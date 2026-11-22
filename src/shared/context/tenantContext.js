const { AsyncLocalStorage } = require('async_hooks');

const asyncLocalStorage = new AsyncLocalStorage();

/**
 * Runs a function within a multi-tenant context.
 *
 * @param {Object} context - { collegeId, slug, college, isPlatform }
 * @param {Function} callback - Function to execute within this context
 * @returns {*} Return value of the callback
 */
function runWithTenantContext(context, callback) {
  return asyncLocalStorage.run(context, callback);
}

/**
 * Runs a function with elevated platform permissions (e.g. background maintenance or super admin).
 *
 * @param {Function} callback
 * @returns {*}
 */
function runAsPlatform(callback) {
  return asyncLocalStorage.run({ isPlatform: true }, callback);
}

/**
 * Returns the current active tenant context.
 * @returns {Object|null}
 */
function getTenantContext() {
  return asyncLocalStorage.getStore() || null;
}

/**
 * Returns the current college ID (string or ObjectId) or null.
 * @returns {string|ObjectId|null}
 */
function getTenantId() {
  const store = asyncLocalStorage.getStore();
  return store ? store.collegeId : null;
}

/**
 * Checks whether the current context is running as a platform job/super admin.
 * @returns {boolean}
 */
function isPlatformContext() {
  const store = asyncLocalStorage.getStore();
  return store ? Boolean(store.isPlatform) : false;
}

module.exports = {
  runWithTenantContext,
  runAsPlatform,
  getTenantContext,
  getTenantId,
  isPlatformContext,
};
