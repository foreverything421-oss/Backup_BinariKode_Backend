const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile, spawn } = require('child_process');
const { LANGUAGE_IDS, SUBMISSION_STATUS } = require('../utils/constants');
// Loaded lazily: importing the judge helpers (CLI/verification scripts) must not open BullMQ/Redis connections.
const enqueueJudgeExecution = (...args) => require('./judgeQueue').enqueueJudgeExecution(...args);
const ApiError = require('../utils/ApiError');
const { requestJudge0Json, closeJudge0Agent } = require('./judgeClient');

let judge0Cache = { checkedAt: 0, available: false };
let lastJudge0InfraError = null;
const JUDGE0_CACHE_TTL_MS = 30000;
const JUDGE0_BATCH_MAX = 20;
const JUDGE0_MAX_BODY_BYTES = 1800 * 1024; // < 2 MiB Nginx limit
const TERMINAL_JUDGE0_MIN_STATUS = 3;

const recordJudge0InfraError = (message, statusCode = 503) => {
  lastJudge0InfraError = {
    message: String(message || 'Judge0 infrastructure error').slice(0, 200),
    statusCode: Number(statusCode) || 503,
    at: new Date().toISOString(),
  };
};

const clearJudge0InfraError = () => {
  lastJudge0InfraError = null;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const clipJudgeOutput = (text, maxBytes = 256 * 1024) => {
  if (typeof text !== 'string' || !text) return '';
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text;
  return `${Buffer.from(text, 'utf8').subarray(0, maxBytes).toString('utf8')}\n...[output truncated]`;
};

const isJudge0Enabled = () =>
  process.env.REQUIRE_JUDGE0 === 'true' || process.env.EXECUTION_PROVIDER === 'judge0';

const EXECUTION_PROVIDER_FLAG_KEY = 'execution_provider_judge0';
const EXECUTION_PROVIDER_REDIS_KEY = 'binarikode:execution_provider';
let providerOverrideCache = { checkedAt: 0, provider: null };
const PROVIDER_CACHE_TTL_MS = 5000;

const invalidateExecutionProviderCache = () => {
  providerOverrideCache = { checkedAt: 0, provider: null };
};

const resolveActiveProvider = async () => {
  if (process.env.REQUIRE_JUDGE0 === 'true') {
    return 'judge0';
  }
  if (process.env.NODE_ENV === 'test' && process.env.ALLOW_DYNAMIC_PROVIDER_IN_TEST !== 'true') {
    return isJudge0Enabled() ? 'judge0' : 'local_sandbox';
  }
  const now = Date.now();
  if (providerOverrideCache.provider && now - providerOverrideCache.checkedAt < PROVIDER_CACHE_TTL_MS) {
    return providerOverrideCache.provider;
  }
  try {
    const { redis, isRedisConnected } = require('../config/redis');
    if (isRedisConnected()) {
      const cached = await redis.get(EXECUTION_PROVIDER_REDIS_KEY);
      if (cached === 'judge0' || cached === 'local_sandbox') {
        providerOverrideCache = { checkedAt: now, provider: cached };
        return cached;
      }
    }
  } catch {
    // Fall through to MongoDB FeatureFlag
  }
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      const FeatureFlag = require('../../models/FeatureFlag');
      const { runAsPlatform } = require('../context/tenantContext');
      const doc = await runAsPlatform(() => FeatureFlag.findOne({ key: EXECUTION_PROVIDER_FLAG_KEY }).select('mode').lean());
      if (doc && (doc.mode === 'global' || doc.mode === 'disabled')) {
        const resolved = doc.mode === 'global' ? 'judge0' : 'local_sandbox';
        providerOverrideCache = { checkedAt: now, provider: resolved };
        return resolved;
      }
    }
  } catch {
    // Fall back to env default if DB/flag lookup is unavailable
  }
  const envDefault = isJudge0Enabled() ? 'judge0' : 'local_sandbox';
  providerOverrideCache = { checkedAt: now, provider: envDefault };
  return envDefault;
};

/**
 * Checks if Judge0 server is reachable via permitted GET /workers endpoint (cached for 30s).
 */
const checkJudge0Health = async () => {
  const now = Date.now();
  if (now - judge0Cache.checkedAt < JUDGE0_CACHE_TTL_MS) {
    return judge0Cache.available;
  }

  try {
    const res = await requestJudge0Json('GET', '/workers', { timeoutMs: 3000 });
    const ok = Boolean(res.ok && Array.isArray(res.data) && res.data.length > 0);
    if (ok) clearJudge0InfraError();
    else recordJudge0InfraError(`Judge0 /workers returned HTTP ${res.status} with no active queues.`, res.status || 503);
    judge0Cache = { checkedAt: now, available: ok };
    return ok;
  } catch (err) {
    recordJudge0InfraError(err?.message || 'Judge0 unreachable', err?.statusCode || 503);
    judge0Cache = { checkedAt: now, available: false };
    return false;
  }
};

const resetJudge0HealthCache = () => {
  judge0Cache = { checkedAt: 0, available: false };
};

const toBase64 = (text) => Buffer.from(String(text ?? ''), 'utf8').toString('base64');
const fromBase64 = (text) => {
  if (typeof text !== 'string' || !text) return '';
  return Buffer.from(text.replace(/\s+/g, ''), 'base64').toString('utf8');
};

const mapJudge0Status = (result) => {
  const judgeStatusId = result?.status?.id;
  if (typeof judgeStatusId !== 'number' || judgeStatusId < 3 || judgeStatusId >= 13) {
    throw new ApiError(503, `Judge0 execution failed with infrastructure status (${judgeStatusId ?? 'unknown'}). Please retry.`);
  }
  let status = SUBMISSION_STATUS.INTERNAL_ERROR;
  if (judgeStatusId === 3) status = SUBMISSION_STATUS.ACCEPTED;
  else if (judgeStatusId === 4) status = SUBMISSION_STATUS.WRONG_ANSWER;
  else if (judgeStatusId === 5) status = SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED;
  else if (judgeStatusId === 6) status = SUBMISSION_STATUS.COMPILE_ERROR;
  else if (judgeStatusId >= 7 && judgeStatusId <= 12) status = SUBMISSION_STATUS.RUNTIME_ERROR;

  const decodedStderr = fromBase64(result?.stderr);
  const stderrRaw = decodedStderr || (status === SUBMISSION_STATUS.RUNTIME_ERROR && result?.status?.description ? result.status.description : '');
  return {
    status,
    stdout: clipJudgeOutput(fromBase64(result?.stdout)),
    stderr: clipJudgeOutput(stderrRaw),
    compile_output: clipJudgeOutput(fromBase64(result?.compile_output)),
    executionTimeMs: result?.time ? Math.round(parseFloat(result.time) * 1000) : null,
    memoryKb: result?.memory || null,
  };
};

const normalizeJavaForJudge0 = (sourceCode) => {
  if (typeof sourceCode !== 'string') return sourceCode;
  if (/\bclass\s+Main\b/.test(sourceCode)) return sourceCode;
  if (!/\bpublic\s+class\s+Solution\b/.test(sourceCode)) return sourceCode;
  const demoted = sourceCode.replace(/\bpublic\s+class\s+Solution\b/, 'class Solution');
  return `${demoted}\npublic class Main { public static void main(String[] args) throws Exception { Solution.main(args); } }\n`;
};

const buildJudge0Submission = (sourceCode, language, stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144) => {
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
    throw new ApiError(400, 'Source code is required.');
  }
  const normalizedLang = typeof language === 'string' ? language.toLowerCase().trim() : '';
  const languageId = LANGUAGE_IDS[normalizedLang];
  if (!languageId) {
    throw new ApiError(400, `Unsupported execution language: ${language}. Supported: ${Object.keys(LANGUAGE_IDS).join(', ')}.`);
  }
  const preparedSource = normalizedLang === 'java' ? normalizeJavaForJudge0(sourceCode) : sourceCode;
  if (Buffer.byteLength(preparedSource, 'utf8') > 64 * 1024) {
    throw new ApiError(400, 'Source code exceeds maximum allowed size (64 KB).');
  }
  const safeStdin = typeof stdin === 'string' ? stdin : String(stdin ?? '');
  if (Buffer.byteLength(safeStdin, 'utf8') > 64 * 1024) {
    throw new ApiError(400, 'Test case input exceeds maximum allowed size (64 KB).');
  }

  const cpuTimeLimit = Math.max(1, Math.ceil(clampTimeLimit(timeLimitMs) / 1000));
  const memoryLimit = Math.min(Math.max(1024, Number(memoryLimitKb) || 262144), 524288);

  return {
    source_code: toBase64(preparedSource),
    language_id: languageId,
    stdin: toBase64(safeStdin),
    cpu_time_limit: cpuTimeLimit,
    memory_limit: memoryLimit,
  };
};

const assertJudge0HttpOk = (res, context) => {
  if (res.ok) return;
  if (res.status === 400 || res.status === 422) {
    const msg = res.data?.error || res.data?.message || `Judge0 rejected ${context} payload (HTTP ${res.status}).`;
    throw new ApiError(400, msg);
  }
  if (res.status === 429) {
    recordJudge0InfraError(`Judge0 rate-limited (HTTP 429) during ${context}`, 429);
    throw new ApiError(503, 'Code execution service is temporarily rate-limited. Please retry shortly.');
  }
  recordJudge0InfraError(`Judge0 ${context} failed with HTTP ${res.status}`, res.status || 503);
  throw new ApiError(503, `Judge0 ${context} failed with HTTP ${res.status}.`);
};

/**
 * Executes a single submission via Judge0 async API (POST /submissions?wait=false + bounded polling).
 */
const executeViaJudge0 = async (sourceCode, language, stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144) => {
  const payload = buildJudge0Submission(sourceCode, language, stdin, timeLimitMs, memoryLimitKb);
  const submitRes = await requestJudge0Json('POST', '/submissions?base64_encoded=true&wait=false', {
    body: payload,
    timeoutMs: 10000,
  });
  assertJudge0HttpOk(submitRes, 'submission');

  const token = submitRes.data?.token;
  if (typeof token !== 'string' || !token.trim()) {
    throw new ApiError(503, 'Judge0 did not return a valid submission token.');
  }

  const deadline = Date.now() + Math.max(15000, clampTimeLimit(timeLimitMs) + 25000);
  let delayMs = 300;
  let lastResult = null;

  while (Date.now() < deadline) {
    const pollRes = await requestJudge0Json('GET', `/submissions/${encodeURIComponent(token)}?base64_encoded=true`, {
      timeoutMs: 5000,
    });
    assertJudge0HttpOk(pollRes, 'poll');
    lastResult = pollRes.data;
    const statusId = lastResult?.status?.id;
    if (typeof statusId === 'number' && statusId >= TERMINAL_JUDGE0_MIN_STATUS) {
      return mapJudge0Status(lastResult);
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    const jitter = Math.round(delayMs * (0.85 + Math.random() * 0.3));
    await sleep(Math.min(jitter, remaining));
    delayMs = Math.min(Math.round(delayMs * 1.6), 1500);
  }

  throw new ApiError(503, 'Code execution timed out waiting for Judge0 result.');
};

/**
 * Executes a batch of inputs via Judge0 batch API (<= 20 per batch, < 2 MiB payload) with bounded polling.
 */
const executeBatchViaJudge0 = async (sourceCode, language, inputs = [], timeLimitMs = 5000, memoryLimitKb = 262144) => {
  if (!inputs.length) return [];
  const allSubmissions = inputs.map((tcInput) => buildJudge0Submission(sourceCode, language, tcInput, timeLimitMs, memoryLimitKb));

  const chunks = [];
  let current = [];
  let currentBytes = 32;
  for (const sub of allSubmissions) {
    const subBytes = Buffer.byteLength(JSON.stringify(sub), 'utf8') + 2;
    if (current.length >= JUDGE0_BATCH_MAX || (current.length > 0 && currentBytes + subBytes > JUDGE0_MAX_BODY_BYTES)) {
      chunks.push(current);
      current = [];
      currentBytes = 32;
    }
    current.push(sub);
    currentBytes += subBytes;
  }
  if (current.length) chunks.push(current);

  const results = [];
  for (const chunk of chunks) {
    const submitRes = await requestJudge0Json('POST', '/submissions/batch?base64_encoded=true', {
      body: { submissions: chunk },
      timeoutMs: 15000,
    });
    assertJudge0HttpOk(submitRes, 'batch submission');

    const created = Array.isArray(submitRes.data) ? submitRes.data : [];
    const tokens = created.map((item) => item?.token).filter((t) => typeof t === 'string' && t.trim());
    if (tokens.length !== chunk.length) {
      throw new ApiError(503, 'Judge0 batch submission returned incomplete tokens.');
    }

    const deadline = Date.now() + Math.max(20000, clampTimeLimit(timeLimitMs) + 30000);
    let delayMs = 300;
    let chunkResults = null;

    while (Date.now() < deadline) {
      const pollRes = await requestJudge0Json(
        'GET',
        `/submissions/batch?tokens=${tokens.map(encodeURIComponent).join(',')}&base64_encoded=true`,
        { timeoutMs: 8000 }
      );
      assertJudge0HttpOk(pollRes, 'batch poll');
      const items = Array.isArray(pollRes.data?.submissions) ? pollRes.data.submissions : null;
      if (!items || items.length !== tokens.length) {
        throw new ApiError(503, 'Judge0 batch poll returned malformed submissions array.');
      }
      if (items.every((item) => typeof item?.status?.id === 'number' && item.status.id >= TERMINAL_JUDGE0_MIN_STATUS)) {
        chunkResults = items.map(mapJudge0Status);
        break;
      }
      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      const jitter = Math.round(delayMs * (0.85 + Math.random() * 0.3));
      await sleep(Math.min(jitter, remaining));
      delayMs = Math.min(Math.round(delayMs * 1.6), 1500);
    }

    if (!chunkResults) {
      throw new ApiError(503, 'Code execution timed out waiting for Judge0 batch result.');
    }

    results.push(...chunkResults);
    if (chunkResults.some((r) => [SUBMISSION_STATUS.COMPILE_ERROR, SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED, SUBMISSION_STATUS.RUNTIME_ERROR, SUBMISSION_STATUS.INTERNAL_ERROR].includes(r.status))) {
      break;
    }
  }

  return results;
};

/**
 * Resolves an execution environment with extended PATH for Railpack (apt/mise), Nixpacks, and container binaries
 */
const getExecutionEnv = () => {
  const currentPath = process.env.PATH || '';
  const home = os.homedir();
  const extraPaths = [
    // Mise shims & tool installation paths (used by Railpack)
    path.join(home, '.local/share/mise/shims'),
    path.join(home, '.local/share/mise/installs/java/21/bin'),
    '/root/.local/share/mise/shims',
    '/home/railway/.local/share/mise/shims',
    '/root/.local/share/mise/installs/java/21/bin',
    '/home/railway/.local/share/mise/installs/java/21/bin',
    // Debian / Ubuntu JVM default-jdk paths
    '/usr/lib/jvm/default-java/bin',
    '/usr/lib/jvm/java-21-openjdk-amd64/bin',
    '/usr/lib/jvm/java-17-openjdk-amd64/bin',
    // Nixpacks profile paths
    '/root/.nix-profile/bin',
    '/nix/var/nix/profiles/default/bin',
    // System standard paths
    '/usr/local/bin',
    '/usr/bin',
    '/bin',
  ];
  // Security: NEVER inherit full server process.env (prevents leaking JWT_SECRET, MONGODB_URI, API keys)
  return {
    PATH: `${extraPaths.join(':')}:${currentPath}`,
    HOME: '/tmp',
    TMPDIR: '/tmp',
    LANG: 'C.UTF-8',
    LC_ALL: 'C.UTF-8',
  };
};


/**
 * Wraps a command in a bubblewrap sandbox: no network, no host filesystem (read-only /usr only),
 * private /tmp, new PID/IPC/UTS namespaces, killed with the parent, plus resource limits.
 * The local runner refuses to execute at all if bwrap is unavailable.
 */
const BWRAP = ['/usr/bin/bwrap', '/bin/bwrap'].find((b) => fs.existsSync(b));
const PRLIMIT = ['/usr/bin/prlimit', '/bin/prlimit'].find((b) => fs.existsSync(b));
const SYSTEMD_RUN = ['/usr/bin/systemd-run', '/bin/systemd-run'].find((b) => fs.existsSync(b));
const javaEtcBinds = (() => {
  try { return fs.readdirSync('/etc').filter((n) => /^java-[\w.-]+$/.test(n)).flatMap((n) => ['--ro-bind-try', `/etc/${n}`, `/etc/${n}`]); } catch { return []; }
})();
// One-time probe: bubblewrap must really be able to create its namespaces on this host (containers often forbid it).
let sandboxProbe = null;
let sandboxProbeAt = 0;
const sandboxUsable = () => {
  // A positive result is cached for the process lifetime; a failure is retried after 30s (never stuck on a transient error).
  if (sandboxProbe !== true && Date.now() - sandboxProbeAt > 30000) {
    sandboxProbeAt = Date.now();
    try {
      const { execFileSync } = require('child_process');
      const probeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-probe-'));
      if (!BWRAP) throw new Error('no bwrap');
      execFileSync(BWRAP, ['--unshare-all', '--die-with-parent', '--ro-bind', '/usr', '/usr', '--symlink', 'usr/lib', '/lib', '--symlink', 'usr/lib64', '/lib64',
        '--proc', '/proc', '--dev', '/dev', '--tmpfs', '/tmp', '--bind', probeDir, '/work', '/usr/bin/true'], { timeout: 5000, stdio: 'ignore' });
      fs.rmSync(probeDir, { recursive: true, force: true });
      sandboxProbe = true;
    } catch { sandboxProbe = false; }
  }
  return sandboxProbe;
};
// Probe cgroups v2 per-job scope enforcement via systemd-run (--user or system scope)
let cgroupProbe = null;
let cgroupProbeAt = 0;
const cgroupsV2Mode = () => {
  if (process.env.DISABLE_CGROUPS_V2 === 'true') return 'none';
  if (cgroupProbe === null || (cgroupProbe === 'none' && Date.now() - cgroupProbeAt > 30000)) {
    cgroupProbeAt = Date.now();
    cgroupProbe = 'none';
    if (SYSTEMD_RUN) {
      const { execFileSync } = require('child_process');
      for (const scopeArgs of [['--user', '--scope'], ['--scope']]) {
        try {
          execFileSync(SYSTEMD_RUN, [...scopeArgs, '--quiet', '-p', 'MemoryMax=64M', '-p', 'TasksMax=16', '-p', 'CPUQuota=100%', '--', '/usr/bin/true'], { timeout: 5000, stdio: 'ignore' });
          cgroupProbe = scopeArgs.includes('--user') ? 'user' : 'system';
          break;
        } catch {
          // try next scope mode
        }
      }
    }
  }
  return cgroupProbe;
};
// 'bwrap' when the sandbox works on this host; otherwise fails closed ('none'). Unsandboxed host execution is permanently disabled.
const localSandboxMode = () => {
  if (BWRAP && sandboxUsable()) {
    if (process.env.REQUIRE_CGROUPS_V2 === 'true' && cgroupsV2Mode() === 'none') return 'none';
    return 'bwrap';
  }
  return 'none';
};
const sandboxCommand = (command, args, cwd, memoryLimitKb = 262144) => {
  if (localSandboxMode() !== 'bwrap' || !BWRAP) {
    throw new ApiError(503, 'Code execution sandbox is unavailable. Please try again shortly.');
  }
  const limits = PRLIMIT ? [PRLIMIT, '--cpu=10', '--nproc=64', '--fsize=16777216', '--nofile=64', '--core=0', '--'] : [];
  const bwrapArgs = [
    '--unshare-all', '--die-with-parent', '--new-session', '--cap-drop', 'ALL', '--clearenv',
    '--setenv', 'PATH', '/usr/local/bin:/usr/bin:/bin', '--setenv', 'HOME', '/tmp', '--setenv', 'LANG', 'C.UTF-8',
    '--ro-bind', '/usr', '/usr', '--symlink', 'usr/lib', '/lib', '--symlink', 'usr/lib64', '/lib64',
    '--symlink', 'usr/bin', '/bin', '--symlink', 'usr/sbin', '/sbin',
    '--ro-bind-try', '/etc/alternatives', '/etc/alternatives', ...javaEtcBinds,
    '--ro-bind-try', '/etc/ld.so.cache', '/etc/ld.so.cache',
    '--proc', '/proc', '--dev', '/dev', '--tmpfs', '/tmp', '--bind', cwd, '/work', '--chdir', '/work',
    ...limits, command, ...args,
  ];
  const cgMode = cgroupsV2Mode();
  if (cgMode !== 'none' && SYSTEMD_RUN) {
    const safeMemKb = Math.min(Math.max(Number(memoryLimitKb) || 262144, 32768), 524288);
    const scopeFlags = cgMode === 'user' ? ['--user', '--scope'] : ['--scope'];
    return {
      command: SYSTEMD_RUN,
      args: [
        ...scopeFlags, '--quiet',
        '-p', `MemoryMax=${safeMemKb}K`,
        '-p', 'MemorySwapMax=0',
        '-p', 'TasksMax=64',
        '-p', 'CPUQuota=100%',
        '--', BWRAP, ...bwrapArgs,
      ],
    };
  }
  return { command: BWRAP, args: bwrapArgs };
};

const runCompiler = (bin, args, cwd, timeoutMs = 8000, customEnv) =>
  new Promise((resolve, reject) => {
    const sb = sandboxCommand(bin, args, cwd, 524288);
    const hostEnv = sb.command === SYSTEMD_RUN ? { ...customEnv, XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR, DBUS_SESSION_BUS_ADDRESS: process.env.DBUS_SESSION_BUS_ADDRESS } : customEnv;
    execFile(sb.command, sb.args, { cwd, timeout: timeoutMs, env: hostEnv, maxBuffer: 512 * 1024 }, (err, _stdout, stderr) => {
      if (err) return reject({ compile: true, stderr: stderr || err.message });
      resolve();
    });
  });

/**
 * Prepares (and compiles once) a local execution context for single or batch runs.
 */
const prepareLocalRunner = async (tmpDir, sourceCode, language) => {
  const execEnv = getExecutionEnv();
  const lang = String(language || 'java').toLowerCase();

  if (lang === 'java') {
    let className = 'Solution';
    const match = sourceCode.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
    if (match) className = match[1];

    const filePath = path.join(tmpDir, `${className}.java`);
    fs.writeFileSync(filePath, sourceCode);

    try {
      await runCompiler('javac', ['--release', '21', `${className}.java`], tmpDir, 8000, execEnv);
    } catch (releaseErr) {
      if (String(releaseErr.stderr || '').includes('invalid flag')) {
        await runCompiler('javac', [`${className}.java`], tmpDir, 8000, execEnv);
      } else {
        throw releaseErr;
      }
    }
    return { cmd: 'java', args: ['-Xmx256m', '-cp', '.', className], execEnv };
  }

  if (lang === 'python') {
    fs.writeFileSync(path.join(tmpDir, 'solution.py'), sourceCode);
    return { cmd: 'python3', args: ['-I', 'solution.py'], execEnv };
  }

  if (lang === 'cpp') {
    fs.writeFileSync(path.join(tmpDir, 'solution.cpp'), sourceCode);
    await runCompiler('g++', ['-O2', 'solution.cpp', '-o', 'solution'], tmpDir, 8000, execEnv);
    return { cmd: './solution', args: [], execEnv };
  }

  if (lang === 'c') {
    fs.writeFileSync(path.join(tmpDir, 'solution.c'), sourceCode);
    await runCompiler('gcc', ['-O2', 'solution.c', '-o', 'solution'], tmpDir, 8000, execEnv);
    return { cmd: './solution', args: [], execEnv };
  }

  throw new ApiError(400, `Unsupported execution language: ${language}`);
};

/**
 * Executes a single or batch of stdins via local runner, compiling once per batch.
 */
const MAX_SOURCE_BYTES = 64 * 1024;
const executeLocally = async (sourceCode, language, stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144) => {
  if (typeof sourceCode !== 'string' || Buffer.byteLength(sourceCode, 'utf8') > MAX_SOURCE_BYTES) {
    throw new ApiError(400, `Source code exceeds maximum allowed size (${MAX_SOURCE_BYTES / 1024} KB).`);
  }
  const isBatch = Array.isArray(stdin);
  const inputs = isBatch ? stdin : [stdin];
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-exec-'));
  const startTime = Date.now();
  let compileTimeMs = 0;

  try {
    let runner;
    try {
      const compileStart = Date.now();
      runner = await prepareLocalRunner(tmpDir, sourceCode, language);
      compileTimeMs = Date.now() - compileStart;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      const compileFail = {
        status: SUBMISSION_STATUS.COMPILE_ERROR,
        stdout: '',
        stderr: '',
        compile_output: err.stderr || 'Compilation failed.',
        compileTimeMs: Date.now() - startTime,
        executionTimeMs: 0,
        memoryKb: null,
      };
      return isBatch ? inputs.map(() => compileFail) : compileFail;
    }

    const CHUNK = 4;
    const results = new Array(inputs.length);
    for (let start = 0; start < inputs.length; start += CHUNK) {
      const slice = inputs.slice(start, start + CHUNK);
      const chunkRes = await Promise.all(
        slice.map(async (tcInput) => {
          const runStart = Date.now();
          const res = await runProcessWithStdin(runner.cmd, runner.args, tmpDir, tcInput, timeLimitMs, runner.execEnv, memoryLimitKb);
          return {
            ...res,
            compile_output: '',
            compileTimeMs,
            executionTimeMs: Date.now() - runStart,
          };
        })
      );
      for (let j = 0; j < chunkRes.length; j++) {
        results[start + j] = chunkRes[j];
      }
      // Stop running remaining chunks if any test case hit TLE or Runtime Error
      if (chunkRes.some((r) => r.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED || r.status === SUBMISSION_STATUS.RUNTIME_ERROR)) {
        break;
      }
    }

    return isBatch ? results : results[0];
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup error
    }
  }
};

/**
 * Runs a child process with stdin piping, bounded output size, and process-group timeout kill
 */
const MAX_OUTPUT_BYTES = 256 * 1024;
const runProcessWithStdin = (command, args, cwd, stdin, timeoutMs, customEnv, memoryLimitKb = 262144) => {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let outputExceeded = false;

    const sb = sandboxCommand(command, args, cwd, memoryLimitKb);
    const baseEnv = customEnv || getExecutionEnv();
    const hostEnv = sb.command === SYSTEMD_RUN ? { ...baseEnv, XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR, DBUS_SESSION_BUS_ADDRESS: process.env.DBUS_SESSION_BUS_ADDRESS } : baseEnv;
    const child = spawn(sb.command, sb.args, {
      cwd,
      env: hostEnv,
      detached: true,
    });

    const killChildGroup = () => {
      try {
        if (child.pid) process.kill(-child.pid, 'SIGKILL');
      } catch {
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
      }
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killChildGroup();
    }, timeoutMs);

    child.stdin.on('error', () => {}); // EPIPE when the program exits without reading its input
    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();

    child.stdout.on('data', (data) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += data.toString().slice(0, MAX_OUTPUT_BYTES - stdout.length);
      } else if (!outputExceeded) {
        outputExceeded = true;
        stdout += '\n...[output truncated]';
        killChildGroup();
      }
    });

    child.stderr.on('data', (data) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += data.toString().slice(0, MAX_OUTPUT_BYTES - stderr.length);
      }
    });

    child.on('close', (code, signal) => {
      clearTimeout(timer);

      if (timedOut) {
        return resolve({
          status: SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED,
          stdout: '',
          stderr: `Time Limit Exceeded (${timeoutMs}ms).`,
          memoryKb: null,
        });
      }

      if (code !== 0) {
        return resolve({
          status: SUBMISSION_STATUS.RUNTIME_ERROR,
          stdout,
          stderr: stderr || `Process exited with error code ${code}`,
          memoryKb: null,
        });
      }

      resolve({
        status: SUBMISSION_STATUS.ACCEPTED,
        stdout,
        stderr: '',
        memoryKb: null,
      });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        status: SUBMISSION_STATUS.RUNTIME_ERROR,
        stdout: '',
        stderr: err.message,
        memoryKb: null,
      });
    });
  });
};

const clampTimeLimit = (ms, min = 500, max = 15000) => {
  const val = Number(ms) || 5000;
  return Math.min(Math.max(val, min), max);
};

/**
 * Direct unqueued code execution (invoked by the BullMQ / semaphore worker)
 */
const runCodeDirect = async (sourceCode, language = 'java', stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144, options = {}) => {
  const safeTimeLimit = clampTimeLimit(timeLimitMs);
  const pinnedProvider = ['judge0', 'local_sandbox'].includes(options?.provider)
    ? options.provider
    : await resolveActiveProvider();
  const useJudge0 = process.env.REQUIRE_JUDGE0 === 'true' || pinnedProvider === 'judge0';

  if (useJudge0) {
    if (Array.isArray(stdin)) {
      return executeBatchViaJudge0(sourceCode, language, stdin, safeTimeLimit, memoryLimitKb);
    }
    return executeViaJudge0(sourceCode, language, stdin, safeTimeLimit, memoryLimitKb);
  }

  // Local sandbox execution (fail-closed if bubblewrap isolation is unavailable)
  if (localSandboxMode() !== 'bwrap') {
    throw new ApiError(503, 'Code execution sandbox is unavailable. Please try again shortly.');
  }

  return executeLocally(sourceCode, language, stdin, safeTimeLimit, memoryLimitKb);
};

const runBatch = async (sourceCode, language = 'java', inputs = [], timeLimitMs = 5000, memoryLimitKb = 262144, options = {}) => {
  if (!inputs.length) return [];
  return runCode(sourceCode, language, inputs, timeLimitMs, memoryLimitKb, options);
};

/**
 * Primary queued code execution function with bounded concurrency & priority support
 */
const runCode = async (sourceCode, language = 'java', stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144, options = {}) => {
  const priority = options.priority ?? 5;
  const provider = ['judge0', 'local_sandbox'].includes(options.provider)
    ? options.provider
    : await resolveActiveProvider();
  return enqueueJudgeExecution(
    {
      sourceCode,
      language,
      stdin,
      timeLimitMs: clampTimeLimit(timeLimitMs),
      memoryLimitKb,
      provider,
    },
    { priority, executor: runCodeDirect }
  );
};

const getExecutionEngine = async () => {
  if ((await resolveActiveProvider()) === 'judge0') {
    return (await checkJudge0Health()) ? 'judge0' : 'unavailable';
  }
  return localSandboxMode() === 'bwrap' ? 'local_sandbox' : 'unavailable';
};

const getExecutionProviderStatus = async () => {
  const { resolveJudge0Config, validateJudge0ProviderConfig } = require('./judgeClient');
  const activeProvider = await resolveActiveProvider();
  let judge0Configured = false;
  let hasMtls = false;
  try {
    const cfg = validateJudge0ProviderConfig();
    judge0Configured = Boolean(cfg.hasExplicitUrl && cfg.authToken);
    hasMtls = cfg.hasMtls;
  } catch {
    try {
      const cfg = resolveJudge0Config();
      hasMtls = cfg.hasMtls;
    } catch {
      // ignore
    }
  }
  const judge0Healthy = judge0Configured ? await checkJudge0Health().catch(() => false) : false;
  const localMode = localSandboxMode();
  const localAvailable = localMode === 'bwrap';
  const activeHealthy = activeProvider === 'judge0' ? judge0Healthy : localAvailable;
  const activeAlert = !activeHealthy
    ? activeProvider === 'judge0'
      ? 'Active provider Azure Judge0 is unhealthy. Manual failover to Local Sandbox is recommended.'
      : 'Active provider Local Sandbox is unavailable on this host.'
    : null;

  return {
    activeProvider,
    activeHealthy,
    activeAlert,
    fallbackActive: activeProvider === 'local_sandbox' && judge0Configured,
    requireJudge0Locked: process.env.REQUIRE_JUDGE0 === 'true',
    envDefaultProvider: isJudge0Enabled() ? 'judge0' : 'local_sandbox',
    judge0: {
      configured: judge0Configured,
      healthy: judge0Healthy,
      hasMtls,
      lastError: lastJudge0InfraError,
      languages: [
        { id: 'java', label: 'Java', compilerId: 62, note: 'Main.java (Solution shim active)' },
        { id: 'cpp', label: 'C++', compilerId: 54 },
        { id: 'c', label: 'C', compilerId: 50 },
        { id: 'python', label: 'Python', compilerId: 71 },
      ],
    },
    localSandbox: {
      available: localAvailable,
      mode: localMode,
      cgroupsV2: cgroupsV2Mode(),
      languages: [
        { id: 'java', label: 'Java', note: 'Host javac / java' },
        { id: 'cpp', label: 'C++', note: 'Host g++ -O2' },
        { id: 'c', label: 'C', note: 'Host gcc -O2' },
        { id: 'python', label: 'Python', note: 'Host python3 -I' },
      ],
    },
  };
};

const setExecutionProvider = async (provider, actor = null, reason = '') => {
  if (!['judge0', 'local_sandbox'].includes(provider)) {
    throw new ApiError(400, "Execution provider must be 'judge0' or 'local_sandbox'.");
  }
  if (process.env.REQUIRE_JUDGE0 === 'true' && provider !== 'judge0') {
    throw new ApiError(403, 'Cannot switch to local_sandbox while REQUIRE_JUDGE0=true is enforced.');
  }
  const previousProvider = await resolveActiveProvider();
  if (provider === 'judge0') {
    const { validateJudge0ProviderConfig } = require('./judgeClient');
    validateJudge0ProviderConfig();
    resetJudge0HealthCache();
    const healthy = await checkJudge0Health();
    if (!healthy) {
      throw new ApiError(503, 'Cannot switch to Judge0: Azure Judge0 server is currently unreachable or has no active queues.');
    }
  } else if (localSandboxMode() !== 'bwrap') {
    throw new ApiError(503, 'Cannot switch to local_sandbox: bubblewrap isolation is unavailable on this host.');
  }

  const FeatureFlag = require('../../models/FeatureFlag');
  const AuditLog = require('../../models/AuditLog');
  const { runAsPlatform } = require('../context/tenantContext');
  const { redis, isRedisConnected } = require('../config/redis');
  const mode = provider === 'judge0' ? 'global' : 'disabled';
  const cleanReason = typeof reason === 'string' && reason.trim() ? reason.trim().slice(0, 300) : 'Super Admin runtime toggle';

  const updated = await runAsPlatform(() =>
    FeatureFlag.findOneAndUpdate(
      { key: EXECUTION_PROVIDER_FLAG_KEY },
      {
        $set: {
          mode,
          updatedAt: new Date(),
          updatedBy: actor?._id || null,
        },
        $inc: { version: 1 },
      },
      { upsert: true, returnDocument: 'after' }
    ).lean()
  );

  if (isRedisConnected()) {
    await redis.set(EXECUTION_PROVIDER_REDIS_KEY, provider).catch(() => {});
  }

  if (actor?._id) {
    await runAsPlatform(() =>
      AuditLog.create({
        collegeId: null,
        actorId: actor._id,
        actorRole: 'super_admin',
        action: 'EXECUTION_PROVIDER_UPDATED',
        targetType: 'FeatureFlag',
        targetId: updated._id,
        meta: {
          adminId: String(actor._id),
          previousProvider,
          newProvider: provider,
          isFallback: previousProvider === 'judge0' && provider === 'local_sandbox',
          reason: cleanReason,
          timestamp: new Date().toISOString(),
        },
      })
    ).catch(() => {});
  }

  invalidateExecutionProviderCache();
  return getExecutionProviderStatus();
};

module.exports = {
  runCode,
  runBatch,
  runCodeDirect,
  runCodeLocallyForValidation: async (...args) => {
    if (process.env.NODE_ENV !== 'test') throw new Error('Local validation requires test environment');
    return executeLocally(...args);
  },
  checkJudge0Health,
  resetJudge0HealthCache,
  closeJudge0Agent,
  getExecutionEngine,
  getExecutionProviderStatus,
  setExecutionProvider,
  invalidateExecutionProviderCache,
  cgroupsV2Mode,
};
