const Redis = require('ioredis');

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

let isConnected = false;

const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false, // Do not block Express if Redis is offline; fail fast to MongoDB
  retryStrategy(times) {
    const delay = Math.min(times * 200, 3000);
    return delay;
  },
  reconnectOnError(err) {
    const targetError = 'READONLY';
    if (err.message.includes(targetError)) {
      return true; // Reconnect on read-only errors
    }
    return false;
  },
});

redis.on('connect', () => {
  isConnected = true;
  const safeRedisUrl = String(REDIS_URL).replace(/:\/\/[^@]+@/, '://***@');
  console.log(`✅ Redis connected successfully: ${safeRedisUrl}`);
});

redis.on('ready', () => {
  isConnected = true;
});

redis.on('error', (err) => {
  isConnected = false;
  // Log once to warn, don't flood console
  if (process.env.NODE_ENV !== 'test') {
    console.warn(`⚠️  Redis warning: ${err.message}. Operating in database-fallback mode.`);
  }
});

redis.on('close', () => {
  isConnected = false;
});

const isRedisConnected = () => isConnected || redis.status === 'ready';

const waitForRedis = async (timeoutMs = 2000) => {
  if (isRedisConnected()) return true;
  return new Promise((resolve) => {
    const onReady = () => {
      cleanup();
      resolve(true);
    };
    const timer = setTimeout(() => {
      cleanup();
      resolve(isRedisConnected());
    }, timeoutMs);
    const cleanup = () => {
      redis.removeListener('ready', onReady);
      clearTimeout(timer);
    };
    redis.once('ready', onReady);
  });
};

module.exports = {
  redis,
  redisClient: redis,
  isRedisConnected,
  waitForRedis,
};
