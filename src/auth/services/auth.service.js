const crypto = require('crypto');
const { assertHubMembership, hubMetadata } = require('../../shared/policies/microHubPolicy');
const User = require('../../models/User');
const College = require('../../models/College');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const { sendVerificationEmail, sendVerificationOtpEmail, sendPasswordResetOtpEmail, sendNotificationEmail } = require('../../shared/services/emailService');
const ApiError = require('../../shared/utils/ApiError');
const cacheService = require('../../shared/services/cacheService');
const { generateRandomToken, signAuthToken } = require('../utils/token.util');
const { checkStudentQuota, notifySeatThresholds } = require('../../shared/services/usageMeter');
const { notify } = require('../../shared/services/notificationService');
const { runAsPlatform } = require('../../shared/context/tenantContext');

const SKIP_EMAIL = process.env.DEV_SKIP_EMAIL_VERIFY === 'true';

const generateToken = generateRandomToken;
const signJWT = signAuthToken;

const registerUser = async ({ email, password, fullName }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // 1. Check allowlist
  const allowEntry = await AuthorizedEmail.findOne({
    email: normalizedEmail,
    isActive: true,
  });

  if (!allowEntry) {
    throw new ApiError(
      403,
      'Your email is not authorized to register. Contact your administrator.'
    );
  }

  if (allowEntry.provisioned) {
    throw new ApiError(
      409,
      'This account has already been directly provisioned with credentials. Please log in directly.'
    );
  }

  const registrationCollege = await College.findById(allowEntry.collegeId).lean();
  if (registrationCollege?.kind === 'micro_hub') {
    return registerTeacher({ email, password, confirmPassword: password, fullName }, allowEntry.collegeId);
  }

  // 2. Check not already registered
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists. Please log in.');
  }

  // Check college student capacity quota
  if (allowEntry.role === 'student' && allowEntry.collegeId) {
    await checkStudentQuota(allowEntry.collegeId);
  }

  // 3. Hash password
  const passwordHash = await User.hashPassword(password);

  // 4. Build user object
  const userData = {
    collegeId: allowEntry.collegeId,
    email: normalizedEmail,
    passwordHash,
    role: allowEntry.role,
    departmentId: allowEntry.departmentId || null,
    fullName: fullName || allowEntry.fullName,
    rollNumber: allowEntry.rollNumber || null,
    passingYear: allowEntry.passingYear || null,
    section: allowEntry.section || null,
    tokenVersion: 0,
    isEmailVerified: SKIP_EMAIL,
    isActive: true,
  };

  // 5. Verification token if needed
  if (!SKIP_EMAIL) {
    const { rawToken, tokenHash } = generateToken();
    userData.emailVerificationTokenHash = tokenHash;
    userData.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const user = await User.create(userData);
    await sendVerificationEmail(user, rawToken);
    return { user, rawToken, requiresVerification: true, token: null };
  }

  // Dev mode — immediate active user
  const user = await User.create(userData);
  const token = signJWT({
    userId: user._id,
    collegeId: user.collegeId,
    role: user.role,
    departmentId: user.departmentId,
    tokenVersion: user.tokenVersion,
  });
  return { user, requiresVerification: false, token };
};

// Compared against when the email is unknown, so "no such user" takes as long as "wrong password"
const dummyPasswordHash = User.hashPassword('timing-equalizer-not-a-real-password');

const authenticateUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();
  
  // 1. Tenant-agnostic user lookup for login
  let user = null;
  let isPlatformUser = false;

  await runAsPlatform(async () => {
    user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      const PlatformUser = require('../../models/PlatformUser');
      user = await PlatformUser.findOne({ email: normalizedEmail }).select('+passwordHash');
      if (user) isPlatformUser = true;
    }
  });

  if (!user) {
    await require('bcryptjs').compare(String(password), await dummyPasswordHash);
    throw new ApiError(401, 'Invalid email or password.');
  }

  // Brute-force lockout check (15 minutes after 5 consecutive failures)
  if (user.lockUntil && user.lockUntil > Date.now()) {
    const remainingMins = Math.ceil((user.lockUntil - Date.now()) / (60 * 1000));
    throw new ApiError(
      429,
      `Account is temporarily locked due to consecutive failed login attempts. Try again in ${remainingMins} minute(s).`
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    // Increment failed login counter
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15-minute lock
      await runAsPlatform(async () => {
        const AuditLog = require('../../models/AuditLog');
        await AuditLog.create({
          collegeId: user.collegeId,
          actorId: user._id,
          actorRole: user.role,
          action: 'ACCOUNT_LOCKED_FAILED_LOGINS',
          targetType: 'User',
          targetId: user._id,
          meta: { failedAttempts: user.failedLoginAttempts },
        });
      });
    }
    await runAsPlatform(async () => {
      await user.save({ validateBeforeSave: false });
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  // Account-state checks run only after the password is proven, so they reveal nothing to a guesser
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated or suspended. Contact platform administration.');
  }

  // Temporary password 72-hour expiry check
  if (user.mustChangePassword && user.tempPasswordExpiresAt && new Date() > user.tempPasswordExpiresAt) {
    throw new ApiError(
      403,
      'Your temporary password has expired. Please contact your college administrator to resend your credentials.'
    );
  }

  // Multi-Tenant Suspension Check: reject non-superadmin users if their college is suspended or deleted
  let college = null;
  if (user.collegeId && user.role !== 'super_admin') {
    await runAsPlatform(async () => {
      college = await College.findById(user.collegeId).select('status name code slug kind ownerId').lean();
    });
    if (!college || ['suspended', 'deleted', 'cancelled'].includes(college.status)) {
      throw new ApiError(
        403,
        !college || ['deleted', 'cancelled'].includes(college.status)
          ? `Access to ${college?.name || 'this organization'} is unavailable because the organization has been removed or cancelled. Please contact platform administration.`
          : `Access to ${college.name || 'this organization'} is currently suspended. Please contact platform administration.`
      );
    }
  }

  if (college?.kind === 'micro_hub') await runAsPlatform(() => assertHubMembership(user, college));

  if (!isPlatformUser && !user.isEmailVerified) {
    throw new ApiError(403, 'Please verify your email before logging in.');
  }

  // Reset failed login counter upon successful authentication
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await runAsPlatform(async () => {
    await user.save({ validateBeforeSave: false });
  });

  await cacheService.del(`cache:user:${user._id}`);

  let token;
  if (isPlatformUser) {
    const { signPlatformToken } = require('../../platform/utils/platformToken.util');
    token = signPlatformToken({
      userId: user._id,
      email: user.email,
      role: 'super_admin',
      tokenVersion: user.tokenVersion || 0,
    });
  } else {
    token = signJWT({
      userId: user._id,
      collegeId: user.collegeId,
      role: user.role,
      departmentId: user.departmentId,
      tokenVersion: user.tokenVersion,
    });
  }

  const userObj = user.toJSON();
  if (college) {
    Object.assign(userObj, hubMetadata(user, college));
    userObj.tenantKind = college.kind || 'college';
    userObj.collegeCode = college.code;
    userObj.collegeSlug = college.slug;
    userObj.collegeName = college.name;
  }

  return { user: userObj, token };
};

const verifyEmailToken = async (token) => {
  if (!token) throw new ApiError(400, 'Verification token is required.');

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationTokenHash +emailVerificationExpires');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired verification token. Request a new one.');
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  const jwtToken = signJWT({
    userId: user._id,
    collegeId: user.collegeId,
    role: user.role,
    departmentId: user.departmentId,
    tokenVersion: user.tokenVersion,
  });
  return { user, token: jwtToken };
};

const resendVerificationToken = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+emailVerificationTokenHash +emailVerificationExpires'
  );

  if (!user) throw new ApiError(404, 'No account found with this email.');
  if (user.isEmailVerified) throw new ApiError(400, 'This account is already verified.');

  const { rawToken, tokenHash } = generateToken();
  user.emailVerificationTokenHash = tokenHash;
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendVerificationEmail(user, rawToken);
  return true;
};

const setFirstTimePassword = async ({ userId, newPassword, currentPassword }) => {
  let user = null;
  let isPlatform = false;

  await runAsPlatform(async () => {
    user = await User.findById(userId).select('+passwordHash');
    if (!user) {
      const PlatformUser = require('../../models/PlatformUser');
      user = await PlatformUser.findById(userId).select('+passwordHash');
      isPlatform = !!user;
    }
  });

  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  // Outside the forced first-login flow, a logged-in session alone must not be enough to take over the account
  if (!user.mustChangePassword && !(currentPassword && (await user.comparePassword(String(currentPassword))))) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  const isSame = await user.comparePassword(newPassword);
  if (isSame) {
    throw new ApiError(400, 'New password cannot be identical to your temporary password.');
  }

  // Security: Disallow setting password equal to email or full name
  const normEmail = (user.email || '').toLowerCase().trim();
  const normFullName = (user.fullName || '').toLowerCase().trim();
  const normPass = newPassword.toLowerCase().trim();
  if (normPass === normEmail || (normFullName && normPass === normFullName)) {
    throw new ApiError(400, 'Password cannot be your email address or full name.');
  }

  user.passwordHash = await (isPlatform ? require('../../models/PlatformUser') : User).hashPassword(newPassword);
  user.mustChangePassword = false;
  user.tempPasswordExpiresAt = null;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await runAsPlatform(async () => {
    await user.save({ validateBeforeSave: false });
  });

  await cacheService.del(`cache:user:${user._id}`);

  // Write AuditLog entry
  await runAsPlatform(async () => {
    const AuditLog = require('../../models/AuditLog');
    await AuditLog.create({
      collegeId: user.collegeId || null,
      actorId: user._id,
      actorRole: user.role,
      action: 'FIRST_TIME_PASSWORD_SET',
      targetType: 'User',
      targetId: user._id,
      meta: { email: user.email },
    });
  });

  let college = null;
  if (user.collegeId) {
    await runAsPlatform(async () => {
      college = await College.findById(user.collegeId).select('name code slug status kind ownerId').lean();
    });
  }

  let token;
  if (isPlatform) {
    const { signPlatformToken } = require('../../platform/utils/platformToken.util');
    token = signPlatformToken({
      userId: user._id,
      email: user.email,
      role: 'super_admin',
      tokenVersion: user.tokenVersion || 0,
    });
  } else {
    token = signJWT({
      userId: user._id,
      collegeId: user.collegeId,
      role: user.role,
      departmentId: user.departmentId,
      tokenVersion: user.tokenVersion,
    });
  }

  const userObj = user.toJSON();
  if (college) {
    Object.assign(userObj, hubMetadata(user, college));
    userObj.tenantKind = college.kind || 'college';
    userObj.collegeCode = college.code;
    userObj.collegeSlug = college.slug;
    userObj.collegeName = college.name;
  }

  return { user: userObj, token };
};

/**
 * Register a teacher invited by an HOD.
 * Requires name, email, password, and matching confirmPassword.
 * Generates a 6-digit cryptographic OTP and dispatches verification email.
 */
const registerTeacher = async ({ fullName, email, password, confirmPassword }, requestedCollegeId) => {
  return runAsPlatform(async () => {
    const normalizedEmail = (email || '').toLowerCase().trim();
    const trimmedName = (fullName || '').trim();

    if (!trimmedName) {
      throw new ApiError(400, 'Full name is required.');
    }

    if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      throw new ApiError(400, 'A valid email address is required.');
    }

    if (!password || !confirmPassword) {
      throw new ApiError(400, 'Password and confirm password are required.');
    }

    if (password !== confirmPassword) {
      throw new ApiError(400, 'Passwords do not match.');
    }

    if (password.length < 8) {
      throw new ApiError(400, 'Password must be at least 8 characters long.');
    }

    // Registration binds to a server-resolved tenant, never a role or OTP flag in the request body.
    const candidates = await AuthorizedEmail.find({ email: normalizedEmail, isActive: true,
      ...(requestedCollegeId ? { collegeId: requestedCollegeId } : {}),
    }).limit(2);
    if (candidates.length > 1) throw new ApiError(409, 'Use the registration link supplied by your administrator.');
    const allowEntry = candidates[0];

    if (!allowEntry) {
      throw new ApiError(
        403,
        'Your email is not authorized to register. Please contact your Department Head or College Administrator.'
      );
    }

    const registrationCollege = await College.findById(allowEntry.collegeId).lean();
    const isHub = registrationCollege?.kind === 'micro_hub';
    if (isHub && (!['active', 'trial'].includes(registrationCollege.status) || allowEntry.status === 'revoked' ||
        (allowEntry.invitationExpiresAt && new Date(allowEntry.invitationExpiresAt) <= new Date()))) {
      throw new ApiError(403, 'This hub invitation is inactive or expired.');
    }
    if (!(isHub ? (registrationCollege.ownerId ? ['college_admin', 'teacher', 'student'] : ['college_admin', 'student']) : ['teacher', 'student']).includes(allowEntry.role)) {
      throw new ApiError(403, 'This registration channel is for authorized faculty and students.');
    }

    if (allowEntry.provisioned) {
      throw new ApiError(
        409,
        'This account has already completed registration. Please log in directly.'
      );
    }

    // If student, enforce seat quota
    if (allowEntry.role === 'student' && allowEntry.collegeId) {
      await checkStudentQuota(allowEntry.collegeId);
    }

    // 2. Check existing user
    let existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser && String(existingUser.collegeId) !== String(allowEntry.collegeId)) {
      throw new ApiError(409, 'This email belongs to an account in another workspace.');
    }
    if (existingUser && (existingUser.isEmailVerified || !existingUser.isActive || existingUser.isDeleted)) {
      throw new ApiError(409, 'An account with this email already exists. Please log in.');
    }

    // 3. Hash password
    const passwordHash = await User.hashPassword(password);

    if (isHub && allowEntry.requireOtp === false) {
      const values = {
        collegeId: allowEntry.collegeId, departmentId: null, email: normalizedEmail, fullName: trimmedName,
        passwordHash, role: allowEntry.role, isEmailVerified: true, isProfileComplete: true, isActive: true,
        emailVerificationOtpHash: null, emailVerificationOtpExpires: null,
        emailVerificationTokenHash: null, emailVerificationExpires: null,
      };
      const user = existingUser ? Object.assign(existingUser, values) : new User(values);
      await user.save();
      await assertHubMembership(user, registrationCollege);
      await AuthorizedEmail.updateOne({ _id: allowEntry._id, isActive: true }, { $set: { provisioned: true, status: 'registered', fullName: trimmedName } });
      const AuditLog = require('../../models/AuditLog');
      await AuditLog.create({ collegeId: user.collegeId, actorId: user._id, actorRole: user.role,
        action: 'MICRO_HUB_REGISTERED_WITHOUT_OTP', targetType: 'User', targetId: user._id,
        meta: { invitedBy: allowEntry.invitedBy },
      });
      const token = signJWT({ userId: user._id, collegeId: user.collegeId, role: user.role, tokenVersion: user.tokenVersion || 0 });
      return { requiresVerification: false, token, user: { ...user.toJSON(), ...hubMetadata(user, registrationCollege), tenantKind: 'micro_hub', collegeCode: registrationCollege.code }, message: 'Registration complete. You can sign in.' };
    }

    // 4. Generate 6-digit OTP for email verification (dispatched to both teachers and students)
    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    const otpSecret = process.env.OTP_SECRET || process.env.JWT_SECRET;
    const otpHash = crypto
      .createHmac('sha256', otpSecret)
      .update(rawOtp)
      .digest('hex');

    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    let user = existingUser;
    if (user) {
      // Update existing unverified user
      user.fullName = trimmedName;
      user.passwordHash = passwordHash;
      user.role = allowEntry.role;
      user.departmentId = allowEntry.departmentId || user.departmentId;
      user.rollNumber = allowEntry.rollNumber || user.rollNumber;
      user.passingYear = allowEntry.passingYear || user.passingYear;
      user.section = allowEntry.section || user.section;
      user.emailVerificationOtpHash = otpHash;
      user.emailVerificationOtpExpires = otpExpires;
      user.emailVerificationOtpAttempts = 0;
      user.emailVerificationOtpLastSentAt = new Date();
      await user.save();
    } else {
      // Create new pending user (teacher or student)
      user = await User.create({
        collegeId: allowEntry.collegeId,
        departmentId: allowEntry.departmentId || null,
        email: normalizedEmail,
        fullName: trimmedName,
        passwordHash,
        role: allowEntry.role,
        rollNumber: allowEntry.rollNumber || null,
        passingYear: allowEntry.passingYear || null,
        section: allowEntry.section || null,
        tokenVersion: 0,
        isEmailVerified: false,
        isActive: true,
        emailVerificationOtpHash: otpHash,
        emailVerificationOtpExpires: otpExpires,
        emailVerificationOtpAttempts: 0,
        emailVerificationOtpLastSentAt: new Date(),
      });
    }

    // 5. Dispatch 6-digit verification code email
    await sendVerificationOtpEmail({
      email: normalizedEmail,
      fullName: trimmedName,
      otpCode: rawOtp,
    });

    return {
      success: true,
      message: 'Registration initiated. A 6-digit verification code has been dispatched to your email.',
      email: normalizedEmail,
      requiresVerification: true,
    };
  });
};

/**
 * Verify 6-digit OTP for email verification.
 * Enforces max 5 attempts, constant-time comparison, and 10-minute validity.
 */
const verifyOtp = async ({ email, otp }) => {
  return runAsPlatform(async () => {
    const normalizedEmail = (email || '').toLowerCase().trim();
    const candidateOtp = (otp || '').toString().trim();

    if (!normalizedEmail) {
      throw new ApiError(400, 'Email address is required.');
    }

    if (!candidateOtp || candidateOtp.length !== 6) {
      throw new ApiError(400, 'Please enter a valid 6-digit verification code.');
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationOtpAttempts'
    );

    if (!user) {
      throw new ApiError(404, 'No account found with this email.');
    }

    if (user.isEmailVerified) {
      throw new ApiError(400, 'Your email is already verified. Please sign in directly.');
    }
    const verificationCollege = await College.findById(user.collegeId).lean();
    if (verificationCollege?.kind === 'micro_hub') {
      if (!['active', 'trial'].includes(verificationCollege.status)) throw new ApiError(403, 'This hub is inactive.');
      await assertHubMembership(user, verificationCollege);
    }

    // Check Expiration
    if (!user.emailVerificationOtpExpires || user.emailVerificationOtpExpires < new Date()) {
      throw new ApiError(400, 'Verification code has expired. Please request a new code.');
    }

    // Check Brute-Force Attempt Limits
    const currentAttempts = user.emailVerificationOtpAttempts || 0;
    if (currentAttempts >= 5) {
      user.emailVerificationOtpHash = null;
      user.emailVerificationOtpExpires = null;
      await user.save();
      throw new ApiError(429, 'Maximum verification attempts exceeded. Please request a new code.');
    }

    // Atomically burn one attempt first so parallel guesses cannot exceed the cap
    const claimed = await User.updateOne(
      { _id: user._id, emailVerificationOtpAttempts: { $not: { $gte: 5 } } },
      { $inc: { emailVerificationOtpAttempts: 1 } }
    );
    if (!claimed.modifiedCount) {
      throw new ApiError(429, 'Maximum verification attempts exceeded. Please request a new code.');
    }

    // Hash candidate OTP with HMAC secret
    const otpSecret = process.env.OTP_SECRET || process.env.JWT_SECRET;
    const candidateHash = crypto
      .createHmac('sha256', otpSecret)
      .update(String(candidateOtp))
      .digest('hex');

    const storedHash = user.emailVerificationOtpHash || '';
    const candidateBuf = Buffer.from(candidateHash, 'hex');
    const storedBuf = Buffer.from(storedHash, 'hex');

    const isMatch =
      candidateBuf.length === storedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, storedBuf);

    if (!isMatch) {
      const remaining = 5 - (currentAttempts + 1);
      throw new ApiError(
        400,
        `Invalid verification code. ${remaining > 0 ? `${remaining} attempt(s) remaining.` : 'Please request a new code.'}`
      );
    }

    // Success: Activate user
    user.isEmailVerified = true;
    user.emailVerificationOtpHash = null;
    user.emailVerificationOtpExpires = null;
    user.emailVerificationOtpAttempts = 0;
    if (user.role === 'student') {
      user.isProfileComplete = verificationCollege?.kind === 'micro_hub' || Boolean(user.rollNumber && user.passingYear && user.section);
    } else {
      user.isProfileComplete = true;
    }
    await user.save();

    // Mark AuthorizedEmail as provisioned and status registered
    const acceptedInvite = await AuthorizedEmail.findOneAndUpdate(
      { email: normalizedEmail, collegeId: user.collegeId },
      { provisioned: true, fullName: user.fullName, status: 'registered' }
    );
    if (acceptedInvite?.invitedBy) {
      notify([acceptedInvite.invitedBy], {
        type: 'invite.accepted',
        title: `${user.fullName || normalizedEmail} joined as ${user.role}`,
        body: normalizedEmail,
        link: user.role === 'student' ? '/teacher/students' : '/teacher/faculty',
        meta: { userId: String(user._id), role: user.role },
        dedupeKey: `invite-accepted:${user._id}`,
      }, { collegeId: user.collegeId });
    }

    if (user.role === 'student') notifySeatThresholds(user.collegeId);

    // Issue active session token
    const token = signJWT({
      userId: user._id,
      collegeId: user.collegeId,
      role: user.role,
      departmentId: user.departmentId,
      tokenVersion: user.tokenVersion,
    });

    const college = await College.findById(user.collegeId).lean();
    const userObj = user.toJSON();
    if (college) {
      Object.assign(userObj, hubMetadata(user, college));
      userObj.tenantKind = college.kind || 'college';
      userObj.collegeCode = college.code;
      userObj.collegeSlug = college.slug;
      userObj.collegeName = college.name;
    }

    return {
      success: true,
      message: 'Email verified successfully! Welcome to BinariKode.',
      token,
      user: userObj,
    };
  });
};

/**
 * Resend 6-digit OTP verification code with 60s cooldown.
 */
const resendOtp = async ({ email }) => {
  return runAsPlatform(async () => {
    const normalizedEmail = (email || '').toLowerCase().trim();
    if (!normalizedEmail) {
      throw new ApiError(400, 'Email address is required.');
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+emailVerificationOtpLastSentAt +emailVerificationOtpExpires'
    );

    if (!user) {
      throw new ApiError(404, 'No account found with this email.');
    }

    if (user.isEmailVerified) {
      throw new ApiError(400, 'Your email is already verified. Please sign in directly.');
    }

    const verificationCollege = await College.findById(user.collegeId).lean();
    if (verificationCollege?.kind === 'micro_hub') {
      if (!['active', 'trial'].includes(verificationCollege.status)) throw new ApiError(403, 'This hub is inactive.');
      await assertHubMembership(user, verificationCollege);
    }

    const now = Date.now();
    if (user.emailVerificationOtpLastSentAt) {
      const elapsed = now - new Date(user.emailVerificationOtpLastSentAt).getTime();
      if (elapsed < 60000) {
        const waitSeconds = Math.ceil((60000 - elapsed) / 1000);
        throw new ApiError(429, `Please wait ${waitSeconds}s before requesting a new code.`);
      }
    }

    // Generate fresh 6-digit OTP
    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    const otpSecret = process.env.OTP_SECRET || process.env.JWT_SECRET;
    const otpHash = crypto
      .createHmac('sha256', otpSecret)
      .update(rawOtp)
      .digest('hex');

    user.emailVerificationOtpHash = otpHash;
    user.emailVerificationOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.emailVerificationOtpAttempts = 0;
    user.emailVerificationOtpLastSentAt = new Date();
    await user.save();

    await sendVerificationOtpEmail({
      email: normalizedEmail,
      fullName: user.fullName,
      otpCode: rawOtp,
    });

    return {
      success: true,
      message: 'A new 6-digit verification code has been dispatched to your email.',
    };
  });
};

/**
 * Complete academic profile for a verified student.
 * Sets rollNumber, passingYear, section, and isProfileComplete = true.
 */
const completeStudentProfile = async ({ userId, rollNumber, passingYear, section }) => {
  return runAsPlatform(async () => {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }
    if (user.role !== 'student') {
      throw new ApiError(403, 'Academic profile completion is only applicable to student accounts.');
    }

    const cleanRoll = (rollNumber || '').trim().toUpperCase();
    if (!cleanRoll || cleanRoll.length < 2 || cleanRoll.length > 40) {
      throw new ApiError(400, 'Please enter a valid University Roll Number (at least 2 characters).');
    }

    const cleanYear = parseInt(passingYear, 10);
    const currentYear = new Date().getFullYear();
    if (!cleanYear || isNaN(cleanYear) || cleanYear < 2000 || cleanYear > currentYear + 10) {
      throw new ApiError(400, `Please select a valid Batch / Passing Year between 2000 and ${currentYear + 10}.`);
    }

    const cleanSection = (section || '').trim().toUpperCase();
    if (!cleanSection || cleanSection.length < 1 || cleanSection.length > 10) {
      throw new ApiError(400, 'Please enter a valid Section (e.g. A, B, C).');
    }

    // Check if rollNumber is already registered by another student in this college
    const existingRoll = await User.findOne({
      collegeId: user.collegeId,
      rollNumber: cleanRoll,
      _id: { $ne: user._id },
    });
    if (existingRoll) {
      throw new ApiError(409, `Roll Number "${cleanRoll}" is already registered by another student in your institution.`);
    }

    user.rollNumber = cleanRoll;
    user.passingYear = cleanYear;
    user.section = cleanSection;
    user.isProfileComplete = true;
    await user.save();

    // Synchronize with AuthorizedEmail if exists
    await AuthorizedEmail.updateOne(
      { collegeId: user.collegeId, email: user.email },
      { rollNumber: cleanRoll, passingYear: cleanYear, section: cleanSection }
    );

    // Invalidate cached user session so /auth/me immediately reflects updated academic credentials
    await cacheService.del(`cache:user:${user._id}`);

    return user;
  });
};

// ─── Forgot password: request OTP → verify OTP (get reset token) → set new password ───

const RESET_OTP_MAX_ATTEMPTS = 5;
const RESET_GENERIC_ERROR = 'Invalid or expired code. Please request a new one.';
const resetHmac = (value) =>
  crypto.createHmac('sha256', process.env.OTP_SECRET || process.env.JWT_SECRET).update(value).digest('hex');
const normEmail = (email) => (email || '').toString().toLowerCase().trim();

/**
 * Request password reset:
 * If user hasn't registered with this email, throws a 404 error prompting them to register.
 * If user exists, enforces 60s cooldown and generates a 6-digit OTP.
 */
const requestPasswordReset = async ({ email }) => {
  const normalizedEmail = normEmail(email);
  return runAsPlatform(async () => {
    const user = await User.findOne({ email: normalizedEmail, role: { $ne: 'super_admin' } });
    if (!user) {
      throw new ApiError(404, "You haven't registered with this email yet. Please register first.");
    }

    if (!user.isEmailVerified) {
      throw new ApiError(403, "Your account email has not been verified yet. Please check your inbox or complete registration.");
    }

    if (!user.isActive) {
      throw new ApiError(403, "Your account has been deactivated. Please contact your college administrator.");
    }

    // Cooldown check: 60s
    const now = Date.now();
    if (user.passwordResetOtpLastSentAt && user.passwordResetOtpLastSentAt > new Date(now - 60 * 1000)) {
      const waitSeconds = Math.ceil(
        (user.passwordResetOtpLastSentAt.getTime() + 60 * 1000 - now) / 1000
      );
      throw new ApiError(429, `Please wait ${waitSeconds} seconds before requesting a new verification code.`);
    }

    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    user.passwordResetOtpHash = resetHmac(rawOtp);
    user.passwordResetOtpExpires = new Date(now + 10 * 60 * 1000);
    user.passwordResetOtpAttempts = 0;
    user.passwordResetOtpLastSentAt = new Date(now);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    if (process.env.NODE_ENV === 'development') {
      console.log(`\n🔐 [DEV] Password Reset OTP generated for ${user.email}\n`);
    }

    await sendPasswordResetOtpEmail({
      email: user.email,
      fullName: user.fullName,
      otpCode: rawOtp,
    }).catch((err) => console.warn('Password reset OTP email failed:', err.message));

    return { email: user.email, message: 'A 6-digit verification code has been sent to your email.' };
  });
};

const verifyPasswordResetOtp = async ({ email, otp }) => {
  const normalizedEmail = normEmail(email);
  return runAsPlatform(async () => {
    const user = await User.findOne({ email: normalizedEmail, role: { $ne: 'super_admin' } }).select(
      '+passwordResetOtpHash +passwordResetOtpExpires'
    );
    if (!user || !user.passwordResetOtpHash || !user.passwordResetOtpExpires || user.passwordResetOtpExpires < new Date()) {
      throw new ApiError(400, RESET_GENERIC_ERROR);
    }

    // Atomically burn one attempt first so parallel guesses cannot exceed the cap
    const claimed = await User.findOneAndUpdate(
      { _id: user._id, passwordResetOtpAttempts: { $lt: RESET_OTP_MAX_ATTEMPTS } },
      { $inc: { passwordResetOtpAttempts: 1 } }
    );
    if (!claimed) {
      await User.updateOne({ _id: user._id }, { $unset: { passwordResetOtpHash: 1, passwordResetOtpExpires: 1 } });
      throw new ApiError(400, RESET_GENERIC_ERROR);
    }

    const candidate = Buffer.from(resetHmac(String(otp)), 'hex');
    const stored = Buffer.from(user.passwordResetOtpHash, 'hex');
    if (candidate.length !== stored.length || !crypto.timingSafeEqual(candidate, stored)) {
      throw new ApiError(400, RESET_GENERIC_ERROR);
    }

    // Atomic single-use consume of the OTP, then issue the short-lived reset token
    const { rawToken, tokenHash } = generateToken();
    const consumed = await User.findOneAndUpdate(
      { _id: user._id, passwordResetOtpHash: user.passwordResetOtpHash },
      {
        $set: { passwordResetTokenHash: tokenHash, passwordResetExpires: new Date(Date.now() + 10 * 60 * 1000) },
        $unset: { passwordResetOtpHash: 1, passwordResetOtpExpires: 1, passwordResetOtpAttempts: 1 },
      }
    );
    if (!consumed) throw new ApiError(400, RESET_GENERIC_ERROR);
    return { resetToken: rawToken };
  });
};

const resetPassword = async ({ resetToken, newPassword }) => {
  const tokenHash = crypto.createHash('sha256').update(String(resetToken)).digest('hex');
  return runAsPlatform(async () => {
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordHash');
    if (!user) throw new ApiError(400, 'Reset session is invalid or has expired. Please start again.');

    if (await user.comparePassword(newPassword)) {
      throw new ApiError(400, 'New password cannot be the same as your current password.');
    }
    const lowerPass = newPassword.toLowerCase().trim();
    if (lowerPass === normEmail(user.email) || lowerPass === (user.fullName || '').toLowerCase().trim()) {
      throw new ApiError(400, 'Password cannot be your email address or full name.');
    }

    // Atomic single-use: new password + revoke every session (tokenVersion) + clear reset state
    const updated = await User.findOneAndUpdate(
      { _id: user._id, passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } },
      {
        $set: {
          passwordHash: await User.hashPassword(newPassword),
          mustChangePassword: false,
          tempPasswordExpiresAt: null,
          failedLoginAttempts: 0,
          lockUntil: null,
        },
        $inc: { tokenVersion: 1 },
        $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1 },
      }
    );
    if (!updated) throw new ApiError(400, 'Reset session is invalid or has expired. Please start again.');

    await cacheService.del(`cache:user:${user._id}`);

    const AuditLog = require('../../models/AuditLog');
    await AuditLog.create({
      collegeId: user.collegeId || null,
      actorId: user._id,
      actorRole: user.role,
      action: 'PASSWORD_RESET_COMPLETED',
      targetType: 'User',
      targetId: user._id,
      meta: {},
    });

    sendNotificationEmail({
      toEmail: user.email,
      toName: user.fullName,
      title: 'Your BinariKode password was changed',
      body: 'Your password was just reset and you were signed out of all devices. If this was not you, contact your administrator immediately.',
      link: '/login',
    }).catch((err) => console.warn('Password changed notice failed:', err.message));
  });
};

const updateUserProfile = async ({ userId, fullName, avatar }) => {
  return runAsPlatform(async () => {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User account not found.');
    }

    if (fullName !== undefined) {
      const trimmedName = String(fullName || '').trim();
      if (!trimmedName || trimmedName.length < 2) {
        throw new ApiError(400, 'Full name must be at least 2 characters.');
      }
      if (trimmedName.length > 100) {
        throw new ApiError(400, 'Full name cannot exceed 100 characters.');
      }
      user.fullName = trimmedName;
    }

    if (avatar !== undefined) {
      if (avatar === null || avatar === '') {
        user.avatar = null;
      } else {
        const strAvatar = String(avatar).trim();
        if (strAvatar.length > 2.5 * 1024 * 1024) {
          throw new ApiError(400, 'Avatar image is too large. Maximum size is 2MB.');
        }
        const isSafeHttps = /^https:\/\/[^\s]+$/i.test(strAvatar);
        const isSafeDataImage = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(strAvatar);
        if (!isSafeHttps && !isSafeDataImage) {
          throw new ApiError(400, 'Avatar must be an https:// URL or a PNG/JPEG/WEBP/GIF base64 image.');
        }
        user.avatar = strAvatar;
      }
    }

    await user.save();

    await cacheService.del(`cache:user:${userId}`);
    await cacheService.delPattern(`cache:student:dash:*:${userId}*`);

    const userObj = user.toJSON();
    delete userObj.passwordHash;
    return userObj;
  });
};

module.exports = {
  updateUserProfile,
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPassword,
  signJWT,
  registerUser,
  registerTeacher,
  verifyOtp,
  resendOtp,
  completeStudentProfile,
  authenticateUser,
  verifyEmailToken,
  resendVerificationToken,
  setFirstTimePassword,
};
