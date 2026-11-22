const mongoose = require('mongoose');
const { getTenantId, isPlatformContext } = require('../context/tenantContext');

/**
 * Mongoose Multi-Tenant Isolation Plugin (Fail-Closed)
 *
 * Enforces strict logical data isolation by automatically injecting
 * the active tenant's `collegeId` into all Mongoose queries and mutations.
 * Throws an error immediately if a tenant model query is executed outside of
 * an active tenant context (unless explicitly marked with `runAsPlatform`).
 */
function tenantScopePlugin(schema) {
  // Ensure collegeId is defined in the schema
  if (!schema.path('collegeId')) {
    schema.add({
      collegeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        required: [true, 'College ID is required for tenant-scoped documents'],
        index: true,
      },
    });
  }

  // List of query operations to hook
  const queryOps = [
    'countDocuments',
    'find',
    'findOne',
    'findOneAndDelete',
    'findOneAndRemove',
    'findOneAndReplace',
    'findOneAndUpdate',
    'replaceOne',
    'updateMany',
    'updateOne',
    'deleteOne',
    'deleteMany',
  ];

  queryOps.forEach((op) => {
    schema.pre(op, function () {
      if (isPlatformContext()) {
        return; // Platform-level queries bypass tenant filter
      }

      const tenantId = getTenantId();
      if (!tenantId) {
        throw new Error(
          `TenantIsolationError: Attempted query "${op}" on tenant-scoped model "${
            this.model ? this.model.modelName : 'Unknown'
          }" without an active tenant context.`
        );
      }

      const currentFilter = this.getFilter() || {};

      // If collegeId is already explicitly provided, verify it strictly matches the tenant context
      if (currentFilter.collegeId) {
        const filterCollegeId = currentFilter.collegeId._id
          ? currentFilter.collegeId._id.toString()
          : currentFilter.collegeId.toString();

        if (filterCollegeId !== tenantId.toString()) {
          throw new Error(
            `TenantCrossAccessViolation: Query filter collegeId (${filterCollegeId}) does not match current tenant context (${tenantId}).`
          );
        }
      } else {
        // Automatically inject collegeId into filter
        this.where({ collegeId: tenantId });
      }
    });
  });

  // Pre-validate hook to auto-inject collegeId before Mongoose schema validation runs
  schema.pre('validate', function () {
    if (isPlatformContext()) {
      return;
    }

    const tenantId = getTenantId();
    if (tenantId && !this.collegeId) {
      this.collegeId = tenantId;
    }
  });

  // Pre-save hook for document creations and updates
  schema.pre('save', function () {
    if (isPlatformContext()) {
      return;
    }

    const tenantId = getTenantId();
    if (!tenantId) {
      // If doc already has collegeId and we are in a non-web environment (e.g. migration script), pass if valid
      if (this.collegeId) return;
      throw new Error(
        `TenantIsolationError: Attempted to save tenant-scoped document on model "${
          this.constructor ? this.constructor.modelName : 'Unknown'
        }" without an active tenant context.`
      );
    }

    if (!this.collegeId) {
      this.collegeId = tenantId;
    } else {
      const docCollegeId = this.collegeId._id
        ? this.collegeId._id.toString()
        : this.collegeId.toString();

      if (docCollegeId !== tenantId.toString()) {
        throw new Error(
          `TenantCrossAccessViolation: Document collegeId (${docCollegeId}) does not match current tenant context (${tenantId}).`
        );
      }
    }
  });

  // Pre-aggregate hook for aggregation pipelines
  schema.pre('aggregate', function () {
    if (isPlatformContext()) {
      return;
    }

    const tenantId = getTenantId();
    if (!tenantId) {
      throw new Error(
        'TenantIsolationError: Aggregation pipeline attempted without an active tenant context.'
      );
    }

    const targetObjectId =
      typeof tenantId === 'string' ? new mongoose.Types.ObjectId(tenantId) : tenantId;

    // Prepend $match: { collegeId } as the very first stage of aggregation
    this.pipeline().unshift({
      $match: { collegeId: targetObjectId },
    });
  });
}

module.exports = tenantScopePlugin;
