const mongoose = require('mongoose');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const usageCounterSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    month: {
      type: String,
      required: [true, 'Month is required (YYYY-MM)'],
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format'],
    },
    judgeRuns: {
      type: Number,
      default: 0,
      min: 0,
    },
    activeStudents: {
      type: Number,
      default: 0,
      min: 0,
    },
    storageMb: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

usageCounterSchema.index({ collegeId: 1, month: 1 }, { unique: true });

// Apply multi-tenant isolation plugin
usageCounterSchema.plugin(tenantScopePlugin);

const UsageCounter = mongoose.model('UsageCounter', usageCounterSchema);

module.exports = UsageCounter;
