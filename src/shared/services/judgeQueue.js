const os = require('os');
const Redis = require('ioredis');
const { Queue, Worker, QueueEvents } = require('bullmq');
const { isRedisConnected } = require('../config/redis');

const QUEUE_NAME = 'binarikode-judge-exec';
const DEFAULT_CONCURRENCY = Math.max(2, Math.min(os.cpus().length || 4, 6));
const JUDGE_CONCURRENCY = Math.max(1, parseInt(process.env.JUDGE_CONCURRENCY, 10) || DEFAULT_CONCURRENCY);
const MAX_QUEUE_DEPTH = Math.max(10, parseInt(process.env.JUDGE_MAX_QUEUE, 10) || 100);
const JOB_WAIT_TIMEOUT_MS = Math.max(10000, parseInt(process.env.JUDGE_QUEUE_TIMEOUT_MS, 10) || 60000);
const ApiError = require('../utils/ApiError');

// ── In-Memory Bounded Semaphore Queue (Fallback when Redis is offline) ────────
class SemaphoreQueue {
  constructor(concurrency, maxWaiting = MAX_QUEUE_DEPTH) {
    this.concurrency = concurrency;
    this.maxWaiting = maxWaiting;
    this.active = 0;
    this.waiting = [];
  }

  run(fn, priority = 5) {
    return new Promise((resolve, reject) => {
      if (this.active >= this.concurrency && this.waiting.length >= this.maxWaiting) {
        return reject(new ApiError(503, 'Execution queue is at capacity. Please retry in a few seconds.'));
      }
      const task = { fn, priority, resolve, reject };
      if (this.active < this.concurrency) {
        this._execute(task);
      } else {
        // Insert ordered by priority (lower number = higher priority)
        const idx = this.waiting.findIndex((item) => item.priority > priority);
        if (idx === -1) this.waiting.push(task);
        else this.waiting.splice(idx, 0, task);
      }
    });
  }

  async _execute(task) {
    this.active++;
    try {
      const result = await task.fn();
      task.resolve(result);
    } catch (err) {
      task.reject(err);
    } finally {
      this.active--;
      if (this.waiting.length > 0 && this.active < this.concurrency) {
        const next = this.waiting.shift();
        this._execute(next);
      }
    }
  }
}

const localSemaphore = new SemaphoreQueue(JUDGE_CONCURRENCY);

// ── BullMQ Redis Queue (Primary Distributed Engine) ───────────────────────────
let queue = null;
let worker = null;
let queueEvents = null;
let bullConnection = null;
let bullReady = false;
let initInProgress = false;
let lastInitFailedAt = 0;
let registeredExecutor = null;
const REINIT_COOLDOWN_MS = 30000;

const createBullConnection = () => {
  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  const conn = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy(times) {
      if (times > 5) return null; // Stop retrying if Redis is unavailable; local semaphore handles traffic
      return Math.min(times * 300, 2000);
    },
  });
  conn.on('error', () => {
    bullReady = false;
  });
  conn.on('ready', () => {
    bullReady = true;
  });
  conn.on('close', () => {
    bullReady = false;
  });
  return conn;
};

/**
 * Registers the raw execution function (runCodeDirect) and initializes BullMQ if Redis is available.
 */
const initJudgeQueue = async (executorFn) => {
  registeredExecutor = executorFn;
  if (bullReady || initInProgress || process.env.DISABLE_BULLMQ === 'true') return;
  if (lastInitFailedAt && Date.now() - lastInitFailedAt < REINIT_COOLDOWN_MS) return;
  initInProgress = true;

  try {
    await closeJudgeQueue();
    bullConnection = createBullConnection();
    await bullConnection.connect();

    queue = new Queue(QUEUE_NAME, {
      connection: bullConnection,
      defaultJobOptions: {
        removeOnComplete: { count: 200, age: 300 },
        removeOnFail: { count: 200, age: 600 },
        attempts: 1,
      },
    });
    queue.setMaxListeners(0);

    queueEvents = new QueueEvents(QUEUE_NAME, {
      connection: bullConnection.duplicate(),
    });
    queueEvents.setMaxListeners(0);
    queueEvents.on('error', () => {
      bullReady = false;
    });

    const externalWorkerMode = process.env.JUDGE_WORKER_MODE === 'external';
    if (!externalWorkerMode) {
      worker = new Worker(
        QUEUE_NAME,
        async (job) => {
          if (!registeredExecutor) {
            throw new Error('Judge executor is not registered.');
          }
          const { sourceCode, language, stdin, timeLimitMs, memoryLimitKb, provider } = job.data;
          return registeredExecutor(sourceCode, language, stdin, timeLimitMs, memoryLimitKb, { provider });
        },
        {
          connection: bullConnection.duplicate(),
          concurrency: JUDGE_CONCURRENCY,
        }
      );

      worker.on('error', () => {
        bullReady = false;
      });
    }

    await Promise.all([
      queueEvents.waitUntilReady(),
      ...(worker ? [worker.waitUntilReady()] : []),
    ]);
    bullReady = true;
    lastInitFailedAt = 0;
    console.log(externalWorkerMode
      ? `✅ Judge BullMQ producer ready (external worker mode, queue=${QUEUE_NAME})`
      : `✅ Judge BullMQ worker ready (concurrency: ${JUDGE_CONCURRENCY})`);
  } catch (err) {
    bullReady = false;
    lastInitFailedAt = Date.now();
    await closeJudgeQueue();
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`⚠️  Judge BullMQ unavailable (${err.message}). Using local bounded semaphore (concurrency: ${JUDGE_CONCURRENCY}).`);
    }
  } finally {
    initInProgress = false;
  }
};

/**
 * Enqueues a code execution job through BullMQ (or bounded local semaphore fallback)
 * and awaits its result without blocking other Express requests.
 */
const enqueueJudgeExecution = async (payload, { priority = 5, executor } = {}) => {
  const execFn = executor || registeredExecutor;
  if (!execFn) {
    throw new Error('No judge executor registered.');
  }

  if (!bullReady && !initInProgress && process.env.DISABLE_BULLMQ !== 'true' && isRedisConnected()) {
    await initJudgeQueue(execFn);
  }

  if (bullReady && queue && queueEvents) {
    try {
      const counts = await queue.getJobCounts('waiting', 'delayed');
      if ((counts.waiting || 0) + (counts.delayed || 0) >= MAX_QUEUE_DEPTH) {
        throw new ApiError(503, 'Execution queue is at capacity. Please retry in a few seconds.');
      }
      const job = await queue.add('exec', payload, { priority });
      return await job.waitUntilFinished(queueEvents, JOB_WAIT_TIMEOUT_MS);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      // If Redis dropped mid-flight, fall through to local bounded semaphore
      if (!bullReady || err.message?.includes('Connection is closed')) {
        return localSemaphore.run(
          () => execFn(payload.sourceCode, payload.language, payload.stdin, payload.timeLimitMs, payload.memoryLimitKb, { provider: payload.provider }),
          priority
        );
      }
      throw err;
    }
  }

  return localSemaphore.run(
    () => execFn(payload.sourceCode, payload.language, payload.stdin, payload.timeLimitMs, payload.memoryLimitKb, { provider: payload.provider }),
    priority
  );
};

const getJudgeQueueStats = async () => {
  if (bullReady && queue) {
    try {
      const counts = await queue.getJobCounts('active', 'waiting', 'delayed');
      return {
        engine: 'bullmq',
        concurrency: JUDGE_CONCURRENCY,
        active: counts.active || 0,
        waiting: (counts.waiting || 0) + (counts.delayed || 0),
      };
    } catch {
      // fall through
    }
  }
  return {
    engine: 'local-semaphore',
    concurrency: JUDGE_CONCURRENCY,
    active: localSemaphore.active,
    waiting: localSemaphore.waiting.length,
  };
};

const closeJudgeQueue = async (force = false) => {
  bullReady = false;
  const closers = [];
  if (worker) closers.push(worker.close(force).catch(() => {}));
  if (queueEvents) closers.push(queueEvents.close().catch(() => {}));
  if (queue) closers.push(queue.close().catch(() => {}));
  if (force) {
    await Promise.race([Promise.all(closers), new Promise(r => setTimeout(r, 250))]);
  } else {
    await Promise.all(closers);
  }
  if (bullConnection) {
    if (force) {
      bullConnection.disconnect();
    } else {
      try {
        await bullConnection.quit();
      } catch {
        bullConnection.disconnect();
      }
    }
  }
  worker = null;
  queueEvents = null;
  queue = null;
  bullConnection = null;
};

module.exports = {
  JUDGE_CONCURRENCY,
  initJudgeQueue,
  enqueueJudgeExecution,
  getJudgeQueueStats,
  closeJudgeQueue,
};
