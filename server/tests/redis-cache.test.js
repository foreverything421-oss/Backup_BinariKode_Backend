/**
 * Redis Caching & Performance Benchmark Test Suite
 * 
 * Validates:
 * 1. Cache-Aside read-through performance & sub-millisecond latency on cache hits.
 * 2. Cache invalidation (del and SCAN-based delPattern).
 * 3. TTL automatic expiration.
 * 4. Distributed atomic locking (concurrency lockouts & release).
 * 5. Fail-open resilience (graceful degradation when Redis is offline).
 */

const assert = require('assert');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const cacheService = require('../src/shared/services/cacheService');
const { isRedisConnected, redisClient, waitForRedis } = require('../src/shared/config/redis');

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runRedisTests() {
  console.log('\n========================================');
  console.log('🧪 RUNNING REDIS CACHING & BENCHMARK SUITE');
  console.log('========================================\n');

  // Wait for connection to settle
  await waitForRedis(3000);

  const connected = isRedisConnected();
  console.log(`🔌 Redis Initial Connection Status: ${connected ? 'CONNECTED (PASS)' : 'DISCONNECTED'}`);
  assert.strictEqual(connected, true, 'Redis must be running on localhost:6379 for this test suite');

  // Clean test namespace
  await cacheService.delPattern('test:*');

  // TEST 1: Cache Miss vs Cache Hit Latency Benchmark
  console.log('\n--- 1. Testing Cache-Aside Latency: Cache Miss vs Cache Hit ---');
  const testKey = `test:benchmark:${Date.now()}`;
  
  // Simulated database fetcher taking 50ms
  const mockDbQuery = async () => {
    await sleep(50);
    return {
      collegeId: 'col_12345',
      name: 'Engineering Campus',
      studentCount: 1500,
      timestamp: Date.now(),
    };
  };

  // Measure Cache Miss (Simulated DB fetch + Redis SET)
  const startMiss = process.hrtime.bigint();
  const missData = await cacheService.remember(testKey, 60, mockDbQuery);
  const endMiss = process.hrtime.bigint();
  const missDurationMs = Number(endMiss - startMiss) / 1e6;

  console.log(`⏱️  Cache MISS Duration (DB fetch): ${missDurationMs.toFixed(2)} ms`);
  assert.strictEqual(missData.name, 'Engineering Campus');

  // Measure Cache Hit (Direct Redis GET)
  const startHit = process.hrtime.bigint();
  const hitData = await cacheService.remember(testKey, 60, mockDbQuery);
  const endHit = process.hrtime.bigint();
  const hitDurationMs = Number(endHit - startHit) / 1e6;

  console.log(`⚡ Cache HIT Duration (Redis fetch): ${hitDurationMs.toFixed(2)} ms`);
  assert.strictEqual(hitData.name, 'Engineering Campus');
  assert.strictEqual(hitData.timestamp, missData.timestamp, 'Hit must return identical cached object');

  // Assert substantial performance speedup
  assert(hitDurationMs < 10, `Cache hit must be sub-10ms (got ${hitDurationMs.toFixed(2)} ms)`);
  assert(hitDurationMs < missDurationMs / 5, 'Cache hit must be at least 5x faster than DB query');
  console.log(`🚀 Speedup Factor: ${(missDurationMs / hitDurationMs).toFixed(1)}x faster via Redis cache! (PASS)`);

  // TEST 2: TTL Expiration
  console.log('\n--- 2. Testing Automatic TTL Expiry ---');
  const ttlKey = `test:ttl:${Date.now()}`;
  await cacheService.set(ttlKey, { active: true }, 1); // 1 second TTL
  const immediate = await cacheService.get(ttlKey);
  assert.strictEqual(immediate.active, true, 'Value must exist immediately');

  console.log('⏳ Waiting 1.2s for TTL expiration...');
  await sleep(1200);
  const expired = await cacheService.get(ttlKey);
  assert.strictEqual(expired, null, 'Expired key must return null');
  console.log('✅ TTL Expiry verified (PASS)');

  // TEST 3: Targeted & Pattern Invalidation
  console.log('\n--- 3. Testing Cache Invalidation (del and delPattern) ---');
  await cacheService.set('test:catalog:page1', { p: 1 }, 60);
  await cacheService.set('test:catalog:page2', { p: 2 }, 60);
  await cacheService.set('test:question:detail:q100', { q: 100 }, 60);

  // delPattern
  await cacheService.delPattern('test:catalog:*');
  const cat1 = await cacheService.get('test:catalog:page1');
  const cat2 = await cacheService.get('test:catalog:page2');
  const qDetail = await cacheService.get('test:question:detail:q100');

  assert.strictEqual(cat1, null, 'Catalog page 1 must be deleted by pattern');
  assert.strictEqual(cat2, null, 'Catalog page 2 must be deleted by pattern');
  assert.strictEqual(qDetail.q, 100, 'Non-matching pattern key must remain untouched');

  // del individual
  await cacheService.del('test:question:detail:q100');
  const qDetailAfter = await cacheService.get('test:question:detail:q100');
  assert.strictEqual(qDetailAfter, null, 'Individual question cache must be deleted');
  console.log('✅ Cache invalidation patterns verified (PASS)');

  // TEST 4: Distributed Mutex Locking
  console.log('\n--- 4. Testing Distributed Concurrency Lock (SET NX EX) ---');
  const lockKey = `test:lock:${Date.now()}`;

  // Process A acquires lock
  const tokenA = await cacheService.acquireLock(lockKey, 5);
  console.log(`🔒 Worker A acquired lock token: ${tokenA}`);
  assert.ok(tokenA, 'Worker A should successfully acquire lock');

  // Process B attempts to acquire same lock -> should be locked out (null)
  const tokenB = await cacheService.acquireLock(lockKey, 5);
  console.log(`🚫 Worker B acquisition attempt: ${tokenB} (Lock contention blocked as expected)`);
  assert.strictEqual(tokenB, null, 'Worker B must be rejected while Worker A holds lock');

  // Worker A releases lock
  await cacheService.releaseLock(lockKey, tokenA);
  console.log('🔓 Worker A released lock');

  // Process B attempts to acquire again -> should succeed now
  const tokenB2 = await cacheService.acquireLock(lockKey, 5);
  console.log(`🔒 Worker B successfully acquired lock after release: ${tokenB2}`);
  assert.ok(tokenB2, 'Worker B should now acquire lock');
  await cacheService.releaseLock(lockKey, tokenB2);
  console.log('✅ Distributed Mutex locking verified (PASS)');

  // TEST 5: Fail-Open Resilience Simulation
  console.log('\n--- 5. Testing Fail-Open Architecture (Graceful Redis Degradation) ---');
  // Simulate when get throws or encounters an issue
  const originalGet = redisClient.get;
  redisClient.get = async () => {
    throw new Error('Simulated Redis network timeout');
  };

  try {
    const fallbackResult = await cacheService.remember('test:fallback:key', 60, async () => {
      return { status: 'fallback_ok', source: 'mongodb_direct' };
    });

    assert.strictEqual(fallbackResult.status, 'fallback_ok');
    assert.strictEqual(fallbackResult.source, 'mongodb_direct');
    console.log('✅ Fail-open verified: System safely fallback to DB query on Redis failure without error! (PASS)');
  } finally {
    redisClient.get = originalGet;
  }

  // Cleanup
  await cacheService.delPattern('test:*');

  console.log('\n========================================');
  console.log('🎉 ALL REDIS TESTS PASSED SUCCESSFULLY!');
  console.log('========================================\n');
}

runRedisTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Redis test failed:', err);
    process.exit(1);
  });
