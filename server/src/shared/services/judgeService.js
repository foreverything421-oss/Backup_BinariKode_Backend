const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile, spawn } = require('child_process');
const { LANGUAGE_IDS, SUBMISSION_STATUS } = require('../utils/constants');
// Loaded lazily: importing the judge helpers (CLI/verification scripts) must not open BullMQ/Redis connections.
const enqueueJudgeExecution = (...args) => require('./judgeQueue').enqueueJudgeExecution(...args);
const ApiError = require('../utils/ApiError');

const JUDGE0_API_URL = process.env.JUDGE0_API_URL || 'http://localhost:2358';
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY || '';

let judge0Cache = { checkedAt: 0, available: false };
const JUDGE0_CACHE_TTL_MS = 30000;

/**
 * Checks if Judge0 server is reachable (cached for 30s to avoid 1.5s probe latency per test case)
 */
const checkJudge0Health = async () => {
  const now = Date.now();
  if (now - judge0Cache.checkedAt < JUDGE0_CACHE_TTL_MS) {
    return judge0Cache.available;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const headers = {};
    if (JUDGE0_API_KEY) headers['X-Auth-Token'] = JUDGE0_API_KEY;

    const res = await fetch(`${JUDGE0_API_URL}/about`, {
      signal: controller.signal,
      headers,
    });
    clearTimeout(timeout);
    judge0Cache = { checkedAt: now, available: res.ok };
    return res.ok;
  } catch {
    judge0Cache = { checkedAt: now, available: false };
    return false;
  }
};

/**
 * Executes code via Judge0 API
 */
const executeViaJudge0 = async (sourceCode, language, stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144) => {
  const languageId = LANGUAGE_IDS[language.toLowerCase()] || 62; // 62 = Java
  const cpuTimeLimit = Math.max(1, Math.ceil(timeLimitMs / 1000));
  const memoryLimit = Math.max(1024, memoryLimitKb);

  const headers = { 'Content-Type': 'application/json' };
  if (JUDGE0_API_KEY) headers['X-Auth-Token'] = JUDGE0_API_KEY;

  const response = await fetch(`${JUDGE0_API_URL}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST',
    headers,
    signal: AbortSignal.timeout(timeLimitMs + 30000),
    body: JSON.stringify({
      source_code: sourceCode,
      language_id: languageId,
      stdin,
      cpu_time_limit: cpuTimeLimit,
      memory_limit: memoryLimit,
    }),
  });

  if (!response.ok) {
    throw new Error(`Judge0 responded with HTTP ${response.status}`);
  }

  const result = await response.json();
  const judgeStatusId = result.status?.id;

  let status = SUBMISSION_STATUS.INTERNAL_ERROR;
  if (judgeStatusId === 3) status = SUBMISSION_STATUS.ACCEPTED;
  else if (judgeStatusId === 4) status = SUBMISSION_STATUS.WRONG_ANSWER;
  else if (judgeStatusId === 5) status = SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED;
  else if (judgeStatusId === 6) status = SUBMISSION_STATUS.COMPILE_ERROR;
  else if (judgeStatusId >= 7 && judgeStatusId <= 12) status = SUBMISSION_STATUS.RUNTIME_ERROR;
  else if (judgeStatusId >= 13) status = SUBMISSION_STATUS.INTERNAL_ERROR;

  return {
    status,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    compile_output: result.compile_output || '',
    executionTimeMs: result.time ? Math.round(parseFloat(result.time) * 1000) : null,
    memoryKb: result.memory || null,
  };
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
const runCodeDirect = async (sourceCode, language = 'java', stdin = '', timeLimitMs = 5000, memoryLimitKb = 262144) => {
  const safeTimeLimit = clampTimeLimit(timeLimitMs);
  const useJudge0 = process.env.REQUIRE_JUDGE0 === 'true' || process.env.EXECUTION_PROVIDER === 'judge0';

  if (useJudge0) {
    const isJudge0Available = await checkJudge0Health();
    if (!isJudge0Available) {
      throw new ApiError(503, 'Code execution is temporarily unavailable. Please try again shortly.');
    }
    if (Array.isArray(stdin)) {
      const CHUNK = 4;
      const results = new Array(stdin.length);
      for (let start = 0; start < stdin.length; start += CHUNK) {
        const slice = stdin.slice(start, start + CHUNK);
        const chunkRes = await Promise.all(
          slice.map((tcInput) => executeViaJudge0(sourceCode, language, tcInput, safeTimeLimit, memoryLimitKb))
        );
        for (let j = 0; j < chunkRes.length; j++) results[start + j] = chunkRes[j];
        if (chunkRes.some((r) => r.status === SUBMISSION_STATUS.COMPILE_ERROR || r.status === SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED || r.status === SUBMISSION_STATUS.RUNTIME_ERROR || r.status === SUBMISSION_STATUS.INTERNAL_ERROR)) {
          break;
        }
      }
      return results;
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
  return enqueueJudgeExecution(
    {
      sourceCode,
      language,
      stdin,
      timeLimitMs: clampTimeLimit(timeLimitMs),
      memoryLimitKb,
    },
    { priority, executor: runCodeDirect }
  );
};

const getExecutionEngine = async () => {
  if (process.env.REQUIRE_JUDGE0 === 'true' || process.env.EXECUTION_PROVIDER === 'judge0') {
    return (await checkJudge0Health()) ? 'judge0' : 'unavailable';
  }
  return localSandboxMode() === 'bwrap' ? 'local_sandbox' : 'unavailable';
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
  getExecutionEngine,
  cgroupsV2Mode,
};
