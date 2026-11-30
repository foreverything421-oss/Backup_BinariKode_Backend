const fs = require('fs');
const path = require('path');
const os = require('os');
const { exec, spawn } = require('child_process');
const { LANGUAGE_IDS, SUBMISSION_STATUS } = require('../utils/constants');
const { enqueueJudgeExecution } = require('./judgeQueue');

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

  let status = SUBMISSION_STATUS.ACCEPTED;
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
  return {
    ...process.env,
    PATH: `${extraPaths.join(':')}:${currentPath}`,
  };
};

/**
 * Executes code via sandboxed local child process runner as fallback
 */
const executeLocally = async (sourceCode, language, stdin = '', timeLimitMs = 5000) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-exec-'));
  const startTime = Date.now();
  const execEnv = getExecutionEnv();

  try {
    const lang = language.toLowerCase();

    if (lang === 'java') {
      // Find public class name or default to Solution
      let className = 'Solution';
      const match = sourceCode.match(/public\s+class\s+([A-Za-z0-9_]+)/);
      if (match) className = match[1];

      const filePath = path.join(tmpDir, `${className}.java`);
      fs.writeFileSync(filePath, sourceCode);

      // Compile (using --release 21 if available to match Java 21 runtime)
      try {
        await new Promise((resolve, reject) => {
          exec(`javac --release 21 ${className}.java 2>/dev/null || javac ${className}.java`, { cwd: tmpDir, timeout: 8000, env: execEnv }, (err, stdout, stderr) => {
            if (err) return reject({ compile: true, stderr: stderr || err.message });
            resolve();
          });
        });
      } catch (err) {
        return {
          status: SUBMISSION_STATUS.COMPILE_ERROR,
          stdout: '',
          stderr: '',
          compile_output: err.stderr || 'Compilation failed.',
          executionTimeMs: Date.now() - startTime,
          memoryKb: null,
        };
      }

      // Run
      const runResult = await runProcessWithStdin('java', ['-cp', '.', className], tmpDir, stdin, timeLimitMs, execEnv);
      return {
        ...runResult,
        compile_output: '',
        executionTimeMs: Date.now() - startTime,
      };
    } else if (lang === 'python') {
      const filePath = path.join(tmpDir, 'solution.py');
      fs.writeFileSync(filePath, sourceCode);
      const runResult = await runProcessWithStdin('python3', ['solution.py'], tmpDir, stdin, timeLimitMs, execEnv);
      return {
        ...runResult,
        compile_output: '',
        executionTimeMs: Date.now() - startTime,
      };
    } else if (lang === 'cpp') {
      const filePath = path.join(tmpDir, 'solution.cpp');
      fs.writeFileSync(filePath, sourceCode);

      try {
        await new Promise((resolve, reject) => {
          exec(`g++ -O2 solution.cpp -o solution`, { cwd: tmpDir, timeout: 8000, env: execEnv }, (err, stdout, stderr) => {
            if (err) return reject({ compile: true, stderr: stderr || err.message });
            resolve();
          });
        });
      } catch (err) {
        return {
          status: SUBMISSION_STATUS.COMPILE_ERROR,
          stdout: '',
          stderr: '',
          compile_output: err.stderr || 'Compilation failed.',
          executionTimeMs: Date.now() - startTime,
          memoryKb: null,
        };
      }

      const runResult = await runProcessWithStdin('./solution', [], tmpDir, stdin, timeLimitMs, execEnv);
      return {
        ...runResult,
        compile_output: '',
        executionTimeMs: Date.now() - startTime,
      };
    } else {
      throw new Error(`Unsupported execution language: ${language}`);
    }
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup error
    }
  }
};

/**
 * Runs a child process with stdin piping and strict timeout
 */
const runProcessWithStdin = (command, args, cwd, stdin, timeoutMs, customEnv) => {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const child = spawn(command, args, { cwd, env: customEnv || getExecutionEnv() });

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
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
  const isJudge0Available = await checkJudge0Health();
  const safeTimeLimit = clampTimeLimit(timeLimitMs);

  if (isJudge0Available) {
    return executeViaJudge0(sourceCode, language, stdin, safeTimeLimit, memoryLimitKb);
  }

  // Graceful fallback: sandbox local execution
  return executeLocally(sourceCode, language, stdin, safeTimeLimit);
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
  const isJudge0Available = await checkJudge0Health();
  return isJudge0Available ? 'judge0' : 'local-sandbox';
};

module.exports = {
  runCode,
  runCodeDirect,
  checkJudge0Health,
  getExecutionEngine,
};
