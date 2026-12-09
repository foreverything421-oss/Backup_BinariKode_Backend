const { redis, isRedisConnected } = require('../config/redis');

// In-flight singleflight promises so 500 concurrent cache misses share 1 DB query
const inflightFetches = new Map();

// In-process locks used only while Redis is unreachable, so locking never silently turns off
const localLocks = new Map();
const acquireLocalLock = (lockKey, ttlSeconds) => {
  if (localLocks.has(lockKey)) return null;
  const token = `local_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const timer = setTimeout(() => {
    const entry = localLocks.get(lockKey);
    if (entry && entry.token === token) localLocks.delete(lockKey);
  }, ttlSeconds * 1000);
  if (typeof timer.unref === 'function') timer.unref();
  localLocks.set(lockKey, { token, timer });
  return token;
};

/**
 * High-Performance In-Memory Cache Service (Cache-Aside Pattern)
 * Features graceful fail-open degradation: if Redis is unreachable or throws,
 * the service falls back directly to the database without disrupting user requests.
 */
class CacheService {
  /**
   * Retrieves an item from Redis cache.
   * @param {string} key
   * @returns {Promise<any|null>} Parsed JSON data or null if miss/offline.
   */
  async get(key) {
    if (!isRedisConnected()) return null;
    try {
      const raw = await redis.get(key);
      if (raw === null || raw === undefined) return null;
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  /**
   * Stores an item in Redis cache with an expiration window.
   * @param {string} key
   * @param {any} value
   * @param {number} ttlSeconds Expiration in seconds
   */
  async set(key, value, ttlSeconds = 300) {
    if (!isRedisConnected() || value === undefined || value === null) return false;
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds && ttlSeconds > 0) {
        await redis.set(key, serialized, 'EX', ttlSeconds);
      } else {
        await redis.set(key, serialized);
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  /**
   * Deletes a specific cache key.
   * @param {string|string[]} keys
   */
  async del(keys) {
    if (!isRedisConnected()) return false;
    try {
      const keyList = Array.isArray(keys) ? keys : [keys];
      if (keyList.length === 0) return true;
      await redis.del(...keyList);
      return true;
    } catch (err) {
      return false;
    }
  }

  /**
   * Deletes all keys matching a wildcard pattern using non-blocking SCAN.
   * Avoids blocking the Redis server event loop with KEYS command.
   * @param {string} pattern e.g. "cache:questions:catalog:*"
   */
  async delPattern(pattern) {
    if (!isRedisConnected()) return false;
    try {
      let cursor = '0';
      do {
        // COUNT 1000 = 10x fewer round trips per sweep; UNLINK frees memory off Redis' main thread
        const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 1000);
        cursor = nextCursor;
        if (keys && keys.length > 0) {
          await redis.unlink(...keys);
        }
      } while (cursor !== '0');
      return true;
    } catch (err) {
      return false;
    }
  }

  /**
   * Cache-Aside Read-Through Helper.
   * Attempts to retrieve from cache; on miss or error, invokes fetcherFn,
   * stores result in Redis asynchronously, and returns data.
   *
   * @param {string} key
   * @param {number} ttlSeconds
   * @param {Function} fetcherFn Async function returning fresh data
   * @returns {Promise<any>}
   */
  async remember(key, ttlSeconds, fetcherFn) {
    // 1. Try cache hit
    const cached = await this.get(key);
    if (cached !== null) {
      return cached;
    }

    // 2. Cache miss: coalesce concurrent fetches for the same key (singleflight)
    if (inflightFetches.has(key)) {
      return inflightFetches.get(key);
    }

    const fetchPromise = (async () => {
      const freshData = await fetcherFn();
      if (freshData !== undefined && freshData !== null) {
        this.set(key, freshData, ttlSeconds).catch(() => {});
      }
      return freshData;
    })();

    inflightFetches.set(key, fetchPromise);
    try {
      return await fetchPromise;
    } finally {
      if (inflightFetches.get(key) === fetchPromise) {
        inflightFetches.delete(key);
      }
    }
  }

  /**
   * Distributed Lock Acquisition (Atomic SET NX EX)
   * Prevents concurrency spikes and duplicate code compilation/runs.
   *
   * @param {string} lockKey
   * @param {number} ttlSeconds Auto-expire safeguard
   * @returns {Promise<string|null>} Random token string if acquired, null if locked
   */
  async acquireLock(lockKey, ttlSeconds = 15) {
    if (!isRedisConnected()) {
      return acquireLocalLock(lockKey, ttlSeconds);
    }
    try {
      const token = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const result = await redis.set(lockKey, token, 'EX', ttlSeconds, 'NX');
      return result === 'OK' ? token : null;
    } catch (err) {
      return acquireLocalLock(lockKey, ttlSeconds);
    }
  }

  /**
   * Safe Distributed Lock Release (Atomic Lua Script)
   * Ensures only the process that acquired the lock can release it.
   *
   * @param {string} lockKey
   * @param {string} token
   */
  async releaseLock(lockKey, token) {
    if (!token) return;
    if (token.startsWith('local_')) {
      const entry = localLocks.get(lockKey);
      if (entry && entry.token === token) {
        clearTimeout(entry.timer);
        localLocks.delete(lockKey);
      }
      return;
    }
    if (!isRedisConnected()) return;
    try {
      const luaScript = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;
      await redis.eval(luaScript, 1, lockKey, token);
    } catch (err) {
      // Ignore release error
    }
  }
}

const cacheService = new CacheService();

module.exports = cacheService;
