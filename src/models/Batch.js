const mongoose = require('mongoose');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const batchSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department ID is required'],
      index: true,
    },
    passingYear: {
      type: Number,
      required: [true, 'Passing year is required'],
      min: 2000,
      max: 2100,
    },
    sections: {
      type: [String],
      default: ['A'],
    },
  },
  {
    timestamps: true,
  }
);

batchSchema.index({ collegeId: 1, departmentId: 1, passingYear: 1 }, { unique: true });

batchSchema.plugin(tenantScopePlugin);

const Batch = mongoose.model('Batch', batchSchema);

module.exports = Batch;
