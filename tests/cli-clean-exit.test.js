const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

// Importing a script/library must never leave Redis, BullMQ or timers running: such processes never exit.
const MODULES = [
  'src/scripts/question-manager/pipeline/sharedBankMigration',
  'src/scripts/question-manager/pipeline/sharedBankCleanupScope',
  'src/scripts/question-manager/pipeline/canonicalMasterImport',
  'src/scripts/question-manager/pipeline/canonicalReconciliation',
  'src/scripts/question-manager/pipeline/rehearsalSnapshot',
  'src/scripts/question-manager/pipeline/masterImportPipeline',
  'src/scripts/question-manager/core/validationPipeline',
  'src/scripts/question-manager/core/sandboxVerifier',
  'src/shared/services/judgeService',
];
for (const mod of MODULES) {
  test(`importing ${mod} exits on its own`, () => {
    const result = spawnSync(process.execPath, ['-e', `require(${JSON.stringify(path.resolve(__dirname, '..', mod))})`], {
      timeout: 20000, encoding: 'utf8', env: { ...process.env, REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6380' } });
    assert.equal(result.error, undefined, `did not exit within 20s: ${result.error?.message}`);
    assert.equal(result.status, 0, result.stderr);
  });
}
