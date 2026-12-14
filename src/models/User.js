const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../shared/utils/constants');
const tenantScopePlugin = require('../shared/plugins/tenantScope');

const userSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [
        function () {
          return this.role !== 'super_admin' && this.accountType !== 'independent';
        },
        'College ID is required',
      ],
      default: null,
      index: true,
    },
    // Account identity is separate from optional institution membership and subscription entitlement.
    accountType: { type: String, enum: ['institution', 'independent'], default: 'institution' },
    subscriptionTier: { type: String, enum: ['free', 'premium'], default: 'free' },
    subscriptionExpiresAt: { type: Date, default: null },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // Never returned in queries by default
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
    teachingDepartmentIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
      default: [],
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    avatar: {
      type: String,
      default: null,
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
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    tempPasswordExpiresAt: {
      type: Date,
      default: null,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    // Email verification — store only the HASH of the token, never the raw token
    emailVerificationTokenHash: {
      type: String,
      select: false,
    },
    emailVerificationExpires: {
      type: Date,
      select: false,
    },
    // 6-digit cryptographic OTP verification
    emailVerificationOtpHash: {
      type: String,
      select: false,
    },
    emailVerificationOtpExpires: {
      type: Date,
      select: false,
    },
    emailVerificationOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    emailVerificationOtpLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },
    // Password reset: 6-digit OTP (step 1) then short-lived reset token (step 2)
    passwordResetOtpHash: { type: String, select: false },
    passwordResetOtpExpires: { type: Date, select: false },
    passwordResetOtpAttempts: { type: Number, select: false },
    passwordResetOtpLastSentAt: { type: Date, select: false },
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for global uniqueness, multi-tenant isolation, and queries
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ collegeId: 1, email: 1 });
userSchema.index(
  { collegeId: 1, rollNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { rollNumber: { $type: 'string' } },
  }
);
userSchema.index({ collegeId: 1, role: 1, isActive: 1 });
userSchema.index({ collegeId: 1, departmentId: 1 });
userSchema.index({ emailVerificationTokenHash: 1 }, { sparse: true });
userSchema.index({ passwordResetTokenHash: 1 }, { sparse: true });

// Instance method: Compare plain password with stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Static method: Hash a password
userSchema.statics.hashPassword = async function (password) {
  return bcrypt.hash(password, 12);
};

// Ensure passwordHash is never returned in toJSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.emailVerificationTokenHash;
  delete obj.emailVerificationExpires;
  delete obj.emailVerificationOtpHash;
  delete obj.emailVerificationOtpExpires;
  delete obj.passwordResetTokenHash;
  delete obj.passwordResetExpires;
  delete obj.passwordResetOtpHash;
  delete obj.passwordResetOtpExpires;
  return obj;
};

// Apply multi-tenant isolation plugin
userSchema.plugin(tenantScopePlugin);

const User = mongoose.model('User', userSchema);

module.exports = User;
