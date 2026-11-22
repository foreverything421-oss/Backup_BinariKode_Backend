const mongoose = require('mongoose');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const assessmentRegistrationSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      required: [true, 'Assessment ID is required'],
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID is required'],
      index: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['registered', 'cancelled'],
      default: 'registered',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate registration per student per assessment within college
assessmentRegistrationSchema.index(
  { collegeId: 1, assessmentId: 1, studentId: 1 },
  { unique: true }
);

assessmentRegistrationSchema.index({ collegeId: 1, assessmentId: 1, status: 1 });

// Apply multi-tenant isolation plugin
assessmentRegistrationSchema.plugin(tenantScopePlugin);

const AssessmentRegistration = mongoose.model(
  'AssessmentRegistration',
  assessmentRegistrationSchema
);

module.exports = AssessmentRegistration;
