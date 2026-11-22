const mongoose = require('mongoose');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const departmentSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
      maxlength: [100, 'Department name cannot exceed 100 characters'],
    },
    code: {
      type: String,
      required: [true, 'Department code is required'],
      trim: true,
      uppercase: true,
      maxlength: [20, 'Department code cannot exceed 20 characters'],
    },
    hodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique department code per college
departmentSchema.index({ collegeId: 1, code: 1 }, { unique: true });
departmentSchema.index({ collegeId: 1, isActive: 1 });

// Apply multi-tenant isolation plugin
departmentSchema.plugin(tenantScopePlugin);

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
