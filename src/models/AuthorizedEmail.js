const mongoose = require('mongoose');
const { ROLES } = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const authorizedEmailSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College ID is required'],
      index: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      required: [true, 'Role is required'],
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    fullName: {
      type: String,
      default: '',
      trim: true,
    },
    rollNumber: {
      type: String,
      trim: true,
      default: null,
    },
    passingYear: {
      type: Number,
      default: null,
    },
    section: {
      type: String,
      default: null,
      uppercase: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    provisioned: {
      type: Boolean,
      default: false,
    },
    requireOtp: { type: Boolean, default: true },
    microHubEmail: { type: String, select: false },
    status: {
      type: String,
      enum: ['invited', 'registered', 'revoked'],
      default: 'invited',
      index: true,
    },
    invitationToken: {
      type: String,
      default: null,
      select: false,
    },
    invitationSentAt: {
      type: Date,
      default: Date.now,
    },
    invitationExpiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for tenant-isolated allowlist
authorizedEmailSchema.index({ collegeId: 1, email: 1 }, { unique: true });
authorizedEmailSchema.index({ microHubEmail: 1 }, { unique: true, sparse: true });
authorizedEmailSchema.index({ collegeId: 1, role: 1, isActive: 1 });
authorizedEmailSchema.index({ collegeId: 1, departmentId: 1 });

// Apply multi-tenant isolation plugin
authorizedEmailSchema.plugin(tenantScopePlugin);

const AuthorizedEmail = mongoose.model('AuthorizedEmail', authorizedEmailSchema);

module.exports = AuthorizedEmail;
