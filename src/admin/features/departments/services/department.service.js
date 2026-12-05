const mongoose = require('mongoose');
const Department = require('../../../../models/Department');
const User = require('../../../../models/User');
const College = require('../../../../models/College');
const AuthorizedEmail = require('../../../../models/AuthorizedEmail');
const Batch = require('../../../../models/Batch');
const AuditLog = require('../../../../models/AuditLog');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { getTenantId, runAsPlatform } = require('../../../../shared/context/tenantContext');
const { generateSecureTempPassword } = require('../../../../shared/utils/passwordGenerator');
const { sendHodCredentialsEmail } = require('../../../../shared/services/emailService');

/**
 * Legacy / simple department creation (optional existing user as HOD)
 */
// Only an active teacher/HOD may head a department (never a student, admin, or deactivated account)
const assertEligibleHod = (user) => {
  if (!user.isActive || !['teacher', 'hod'].includes(user.role)) {
    throw new ApiError(400, 'Only an active teacher can be assigned as HOD.');
  }
};

const createDepartment = async ({ name, code, hodId }) => {
  const normalizedCode = (code || '').toUpperCase().trim();
  const normalizedName = (name || '').trim();

  if (!normalizedName) {
    throw new ApiError(400, 'Department name is required.');
  }

  if (!normalizedCode) {
    throw new ApiError(400, 'Department code is required.');
  }

  const collegeId = getTenantId();

  // Check code uniqueness within college
  const existing = await Department.findOne({ code: normalizedCode });
  if (existing) {
    throw new ApiError(409, `Department with code "${normalizedCode}" already exists in this college.`);
  }

  let hodUser = null;
  if (hodId) {
    hodUser = await User.findById(hodId);
    if (!hodUser) {
      throw new ApiError(404, 'Designated HOD user not found.');
    }
    assertEligibleHod(hodUser);
  }

  const department = await Department.create({
    collegeId,
    name: normalizedName,
    code: normalizedCode,
    hodId: hodUser ? hodUser._id : null,
    isActive: true,
  });

  if (hodUser) {
    hodUser.role = 'hod';
    hodUser.departmentId = department._id;
    hodUser.tokenVersion = (hodUser.tokenVersion || 0) + 1;
    await hodUser.save({ validateBeforeSave: false });
    await cacheService.del(`cache:user:${hodUser._id}`);
  }

  const currentYear = new Date().getFullYear();
  await Batch.create({
    collegeId,
    departmentId: department._id,
    passingYear: currentYear + 3,
    sections: ['A', 'B'],
  });

  await cacheService.delPattern('cache:departments:*');

  return department;
};

/**
 * Provision a Department and newly created HOD atomically with a one-time temporary password.
 * Transactional: if Brevo or SMTP email dispatch fails, transaction aborts completely.
 */
const createDepartmentWithHod = async ({ name, code, hodFullName, hodEmail, actorUser, ip }) => {
  const normalizedCode = (code || '').toUpperCase().trim();
  const normalizedName = (name || '').trim();
  const normalizedEmail = (hodEmail || '').toLowerCase().trim();
  const normalizedHodName = (hodFullName || '').trim();

  if (!normalizedName) throw new ApiError(400, 'Department name is required.');
  if (!normalizedCode) throw new ApiError(400, 'Department code is required.');
  if (!normalizedEmail) throw new ApiError(400, 'HOD email address is required.');
  if (!normalizedHodName) throw new ApiError(400, 'HOD full name is required.');

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(normalizedEmail)) {
    throw new ApiError(400, 'Please provide a valid HOD email address.');
  }

  const collegeId = getTenantId();
  if (!collegeId) {
    throw new ApiError(400, 'Active college tenant context is required.');
  }

  let college = null;
  await runAsPlatform(async () => {
    college = await College.findById(collegeId).select('name code slug status').lean();
  });

  if (!college) {
    throw new ApiError(404, 'College tenant not found.');
  }

  if (college.status === 'suspended') {
    throw new ApiError(403, 'Cannot provision departments while organization account is suspended.');
  }

  // 1. Pre-checks for collisions
  const existingDeptCode = await Department.findOne({ code: normalizedCode });
  if (existingDeptCode) {
    throw new ApiError(409, `Department with code "${normalizedCode}" already exists in this college.`);
  }

  const existingDeptName = await Department.findOne({
    name: { $regex: new RegExp(`^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
  });
  if (existingDeptName) {
    throw new ApiError(409, `Department with name "${normalizedName}" already exists in this college.`);
  }

  // Global email uniqueness check
  let existingUser = null;
  await runAsPlatform(async () => {
    existingUser = await User.findOne({ email: normalizedEmail }).lean();
  });
  if (existingUser) {
    throw new ApiError(
      409,
      `A user with email "${normalizedEmail}" already exists on the platform. Cannot provision as new HOD.`
    );
  }

  const existingAuthEmail = await AuthorizedEmail.findOne({ email: normalizedEmail }).lean();
  if (existingAuthEmail && existingAuthEmail.role !== 'hod') {
    throw new ApiError(
      409,
      `Email "${normalizedEmail}" is already registered on the allowlist for role "${existingAuthEmail.role}".`
    );
  }

  // 2. Generate secure 14-character temporary password
  const tempPassword = generateSecureTempPassword(14);
  const passwordHash = await User.hashPassword(tempPassword);
  const tempPasswordExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

  // 3. Multi-Document ACID Transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  let createdDeptId = null;

  try {
    // A. Create HOD User
    const [hodUser] = await User.create(
      [
        {
          collegeId,
          email: normalizedEmail,
          passwordHash,
          fullName: normalizedHodName,
          role: 'hod',
          departmentId: null,
          mustChangePassword: true,
          tempPasswordExpiresAt,
          failedLoginAttempts: 0,
          lockUntil: null,
          isEmailVerified: true,
          isActive: true,
          tokenVersion: 0,
        },
      ],
      { session }
    );

    // B. Create Department
    const [dept] = await Department.create(
      [
        {
          collegeId,
          name: normalizedName,
          code: normalizedCode,
          hodId: hodUser._id,
          isActive: true,
        },
      ],
      { session }
    );
    createdDeptId = dept._id;

    // C. Link User to Department
    hodUser.departmentId = dept._id;
    await hodUser.save({ session, validateBeforeSave: false });

    // D. Upsert AuthorizedEmail
    await AuthorizedEmail.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          collegeId,
          email: normalizedEmail,
          role: 'hod',
          fullName: normalizedHodName,
          departmentId: dept._id,
          provisioned: true,
          isActive: true,
          invitedBy: actorUser?._id || null,
        },
      },
      { upsert: true, new: true, session }
    );

    // E. Initial Batch
    const currentYear = new Date().getFullYear();
    await Batch.create(
      [
        {
          collegeId,
          departmentId: dept._id,
          passingYear: currentYear + 3,
          sections: ['A', 'B'],
        },
      ],
      { session }
    );

    // F. Audit Log (Never log plaintext password!)
    await AuditLog.create(
      [
        {
          collegeId,
          actorId: actorUser?._id || null,
          actorRole: actorUser?.role || 'college_admin',
          action: 'HOD_PROVISIONED',
          targetType: 'Department',
          targetId: dept._id,
          meta: {
            departmentCode: normalizedCode,
            departmentName: normalizedName,
            hodEmail: normalizedEmail,
            hodFullName: normalizedHodName,
            hodUserId: hodUser._id,
            tempPasswordExpiresAt,
          },
          ip: ip || null,
        },
      ],
      { session }
    );

    // G. Transactional Dispatch of Credentials Email
    try {
      await sendHodCredentialsEmail({
        hodEmail: normalizedEmail,
        hodName: normalizedHodName,
        departmentName: normalizedName,
        collegeName: college.name,
        collegeCode: college.code,
        password: tempPassword,
        tempPasswordExpiresAt,
        loginUrl: `${process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:5173'}/login?college=${college.code}`,
      });
    } catch (emailErr) {
      // If email transmission fails, abort transaction immediately. Zero orphaned accounts!
      await session.abortTransaction();
      session.endSession();
      throw new ApiError(
        502,
        `Credentials email dispatch failed: ${emailErr.message}. Department and HOD creation rolled back.`
      );
    }

    // Commit transaction
    await session.commitTransaction();
    session.endSession();
    await cacheService.delPattern('cache:departments:*');
  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    throw err;
  }

  return getDepartmentById(createdDeptId);
};

/**
 * All-or-nothing batch provisioning of departments + HODs.
 * If any single department, user, or email fails, the entire batch is rolled back atomically.
 */
const createDepartmentsBatch = async ({ departments, actorUser, ip }) => {
  if (!Array.isArray(departments) || departments.length === 0) {
    throw new ApiError(400, 'Batch array of departments is required and cannot be empty.');
  }

  if (departments.length > 50) {
    throw new ApiError(400, 'Batch size exceeds maximum limit of 50 departments per request.');
  }

  const collegeId = getTenantId();
  if (!collegeId) throw new ApiError(400, 'Active college tenant context is required.');

  let college = null;
  await runAsPlatform(async () => {
    college = await College.findById(collegeId).select('name code slug status').lean();
  });

  if (!college) throw new ApiError(404, 'College tenant not found.');
  if (college.status === 'suspended') {
    throw new ApiError(403, 'Cannot provision departments while organization account is suspended.');
  }

  // 1. In-memory validation & Intra-batch duplicate check
  const seenCodes = new Set();
  const seenNames = new Set();
  const seenEmails = new Set();
  const emailRegex = /^\S+@\S+\.\S+$/;

  const sanitizedRows = departments.map((row, index) => {
    const code = (row.code || '').toUpperCase().trim();
    const name = (row.name || '').trim();
    const hodEmail = (row.hodEmail || '').toLowerCase().trim();
    const hodFullName = (row.hodFullName || '').trim();

    if (!code) throw new ApiError(400, `Row ${index + 1}: Department code is required.`);
    if (!name) throw new ApiError(400, `Row ${index + 1}: Department name is required.`);
    if (!hodEmail) throw new ApiError(400, `Row ${index + 1}: HOD email is required.`);
    if (!emailRegex.test(hodEmail)) throw new ApiError(400, `Row ${index + 1}: Invalid email address "${hodEmail}".`);
    if (!hodFullName) throw new ApiError(400, `Row ${index + 1}: HOD full name is required.`);

    if (seenCodes.has(code)) {
      throw new ApiError(400, `Duplicate department code "${code}" found in batch at row ${index + 1}.`);
    }
    if (seenNames.has(name.toLowerCase())) {
      throw new ApiError(400, `Duplicate department name "${name}" found in batch at row ${index + 1}.`);
    }
    if (seenEmails.has(hodEmail)) {
      throw new ApiError(400, `Duplicate HOD email "${hodEmail}" found in batch at row ${index + 1}.`);
    }

    seenCodes.add(code);
    seenNames.add(name.toLowerCase());
    seenEmails.add(hodEmail);

    return { code, name, hodEmail, hodFullName };
  });

  // 2. Pre-check database for collisions
  const existingCodes = await Department.find({ code: { $in: Array.from(seenCodes) } }).select('code').lean();
  if (existingCodes.length > 0) {
    const list = existingCodes.map((d) => d.code).join(', ');
    throw new ApiError(409, `Department code(s) already exist in this college: ${list}`);
  }

  let collidingUsers = [];
  await runAsPlatform(async () => {
    collidingUsers = await User.find({ email: { $in: Array.from(seenEmails) } }).select('email').lean();
  });
  if (collidingUsers.length > 0) {
    const list = collidingUsers.map((u) => u.email).join(', ');
    throw new ApiError(409, `Email(s) already in use on the platform: ${list}`);
  }

  // 3. Single ACID transaction for the entire batch
  const session = await mongoose.startSession();
  session.startTransaction();

  const emailPayloads = [];
  const createdDeptIds = [];

  try {
    for (const item of sanitizedRows) {
      const tempPassword = generateSecureTempPassword(14);
      const passwordHash = await User.hashPassword(tempPassword);
      const tempPasswordExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

      const [hodUser] = await User.create(
        [
          {
            collegeId,
            email: item.hodEmail,
            passwordHash,
            fullName: item.hodFullName,
            role: 'hod',
            departmentId: null,
            mustChangePassword: true,
            tempPasswordExpiresAt,
            failedLoginAttempts: 0,
            lockUntil: null,
            isEmailVerified: true,
            isActive: true,
            tokenVersion: 0,
          },
        ],
        { session }
      );

      const [dept] = await Department.create(
        [
          {
            collegeId,
            name: item.name,
            code: item.code,
            hodId: hodUser._id,
            isActive: true,
          },
        ],
        { session }
      );
      createdDeptIds.push(dept._id);

      hodUser.departmentId = dept._id;
      await hodUser.save({ session, validateBeforeSave: false });

      await AuthorizedEmail.findOneAndUpdate(
        { email: item.hodEmail },
        {
          $set: {
            collegeId,
            email: item.hodEmail,
            role: 'hod',
            fullName: item.hodFullName,
            departmentId: dept._id,
            provisioned: true,
            isActive: true,
            invitedBy: actorUser?._id || null,
          },
        },
        { upsert: true, new: true, session }
      );

      const currentYear = new Date().getFullYear();
      await Batch.create(
        [
          {
            collegeId,
            departmentId: dept._id,
            passingYear: currentYear + 3,
            sections: ['A', 'B'],
          },
        ],
        { session }
      );

      emailPayloads.push({
        hodEmail: item.hodEmail,
        hodName: item.hodFullName,
        departmentName: item.name,
        tempPassword,
        tempPasswordExpiresAt,
      });
    }

    // Write batch audit log
    await AuditLog.create(
      [
        {
          collegeId,
          actorId: actorUser?._id || null,
          actorRole: actorUser?.role || 'college_admin',
          action: 'BATCH_HOD_PROVISIONED',
          targetType: 'College',
          targetId: collegeId,
          meta: {
            count: sanitizedRows.length,
            departments: sanitizedRows.map((r) => ({ code: r.code, email: r.hodEmail })),
          },
          ip: ip || null,
        },
      ],
      { session }
    );

    // Dispatch all emails. If ANY fails, roll back the ENTIRE batch.
    for (const ep of emailPayloads) {
      try {
        await sendHodCredentialsEmail({
          hodEmail: ep.hodEmail,
          hodName: ep.hodName,
          departmentName: ep.departmentName,
          collegeName: college.name,
          collegeCode: college.code,
          password: ep.tempPassword,
          tempPasswordExpiresAt: ep.tempPasswordExpiresAt,
          loginUrl: `${process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:5173'}/login?college=${college.code}`,
        });
      } catch (mailErr) {
        await session.abortTransaction();
        session.endSession();
        throw new ApiError(
          502,
          `Failed to deliver credentials email to ${ep.hodEmail}: ${mailErr.message}. All-or-nothing batch import cancelled and rolled back.`
        );
      }
    }

    await session.commitTransaction();
    session.endSession();
    await cacheService.delPattern('cache:departments:*');
  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    throw err;
  }

  return listDepartments();
};

/**
 * Resend temporary credentials to an HOD who has not yet completed first-time password setup.
 */
const resendHodCredentials = async ({ departmentId, actorUser, ip }) => {
  const department = await Department.findById(departmentId);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  if (!department.hodId) {
    throw new ApiError(400, 'This department currently does not have an assigned HOD.');
  }

  const hodUser = await User.findById(department.hodId);
  if (!hodUser) {
    throw new ApiError(404, 'Assigned HOD user account not found.');
  }

  if (!hodUser.mustChangePassword) {
    throw new ApiError(
      400,
      'The HOD has already completed initial security setup and set a permanent password. Credentials cannot be resent.'
    );
  }

  const collegeId = getTenantId();
  let college = null;
  await runAsPlatform(async () => {
    college = await College.findById(collegeId).select('name code slug status').lean();
  });

  if (!college) throw new ApiError(404, 'College tenant not found.');

  const newTempPassword = generateSecureTempPassword(14);
  const passwordHash = await User.hashPassword(newTempPassword);
  const tempPasswordExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  // Invalidate any active session, reset lockouts, update temp password
  hodUser.passwordHash = passwordHash;
  hodUser.tempPasswordExpiresAt = tempPasswordExpiresAt;
  hodUser.failedLoginAttempts = 0;
  hodUser.lockUntil = null;
  hodUser.tokenVersion = (hodUser.tokenVersion || 0) + 1;
  await hodUser.save({ validateBeforeSave: false });
  await cacheService.del(`cache:user:${hodUser._id}`);

  // Send credentials email
  await sendHodCredentialsEmail({
    hodEmail: hodUser.email,
    hodName: hodUser.fullName,
    departmentName: department.name,
    collegeName: college.name,
    collegeCode: college.code,
    password: newTempPassword,
    tempPasswordExpiresAt,
    loginUrl: `${process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:5173'}/login?college=${college.code}`,
  });

  // Audit log
  await AuditLog.create({
    collegeId,
    actorId: actorUser?._id || null,
    actorRole: actorUser?.role || 'college_admin',
    action: 'HOD_CREDENTIALS_RESENT',
    targetType: 'User',
    targetId: hodUser._id,
    meta: {
      departmentId: department._id,
      departmentCode: department.code,
      hodEmail: hodUser.email,
      tempPasswordExpiresAt,
    },
    ip: ip || null,
  });

  return {
    success: true,
    message: `Fresh credentials successfully sent to ${hodUser.email}. Temporary password expires in 72 hours.`,
    tempPasswordExpiresAt,
  };
};

/**
 * List all departments in the current tenant with populated HOD info and student/teacher counts.
 */
const listDepartments = async (query = {}) => {
  const { getTenantId } = require('../../../../shared/context/tenantContext');
  const tenantScope = query.collegeId || getTenantId() || 'tenant';
  const cacheKey = `cache:departments:list:${tenantScope}:${query.isActive !== undefined ? query.isActive : 'all'}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const filter = {};
    if (query.collegeId) {
      filter.collegeId = query.collegeId;
    }
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true' || query.isActive === true;
    }

    const departments = await Department.find(filter)
      .populate('collegeId', 'name code slug')
      .populate(
        'hodId',
        'fullName email role rollNumber mustChangePassword tempPasswordExpiresAt failedLoginAttempts lockUntil'
      )
      .sort({ name: 1 })
      .lean();

    const deptIds = departments.map((d) => d._id);
    const roleCounts = deptIds.length
      ? await User.aggregate([
          { $match: { departmentId: { $in: deptIds }, isActive: true, role: { $in: ['teacher', 'hod', 'student'] } } },
          { $group: { _id: { departmentId: '$departmentId', role: '$role' }, count: { $sum: 1 } } },
        ])
      : [];

    const countMap = new Map();
    for (const row of roleCounts) {
      const deptKey = String(row._id.departmentId);
      if (!countMap.has(deptKey)) countMap.set(deptKey, { teacherCount: 0, studentCount: 0 });
      const entry = countMap.get(deptKey);
      if (row._id.role === 'student') entry.studentCount += row.count;
      else entry.teacherCount += row.count;
    }

    return departments.map((dept) => {
      const counts = countMap.get(String(dept._id)) || { teacherCount: 0, studentCount: 0 };
      return {
        ...dept,
        teacherCount: counts.teacherCount,
        studentCount: counts.studentCount,
      };
    });
  });
};

const getDepartmentById = async (deptId) => {
  const department = await Department.findById(deptId)
    .populate(
      'hodId',
      'fullName email role rollNumber mustChangePassword tempPasswordExpiresAt failedLoginAttempts lockUntil'
    )
    .lean();

  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const [teacherCount, studentCount] = await Promise.all([
    User.countDocuments({ departmentId: deptId, role: { $in: ['teacher', 'hod'] }, isActive: true }),
    User.countDocuments({ departmentId: deptId, role: 'student', isActive: true }),
  ]);

  return {
    ...department,
    teacherCount,
    studentCount,
  };
};

const updateDepartment = async (deptId, { name, code, hodId, isActive }) => {
  const department = await Department.findById(deptId);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  if (name !== undefined) {
    const trimmed = (name || '').trim();
    if (!trimmed) throw new ApiError(400, 'Department name cannot be empty.');
    department.name = trimmed;
  }

  if (code !== undefined) {
    const trimmedCode = (code || '').toUpperCase().trim();
    if (!trimmedCode) throw new ApiError(400, 'Department code cannot be empty.');

    const duplicate = await Department.findOne({
      code: trimmedCode,
      _id: { $ne: department._id },
    });
    if (duplicate) {
      throw new ApiError(409, `Department with code "${trimmedCode}" already exists.`);
    }
    department.code = trimmedCode;
  }

  if (isActive !== undefined) {
    department.isActive = Boolean(isActive);
  }

  // Handle HOD assignment / reassignment
  if (hodId !== undefined) {
    const oldHodId = department.hodId ? department.hodId.toString() : null;
    const newHodId = hodId ? hodId.toString() : null;

    if (oldHodId !== newHodId) {
      // Validate the new HOD before touching the old one, so a rejected request changes nothing
      const newHod = newHodId ? await User.findById(newHodId) : null;
      if (newHodId && !newHod) {
        throw new ApiError(404, 'New HOD user not found.');
      }
      if (newHod) assertEligibleHod(newHod);

      if (oldHodId) {
        const oldHod = await User.findById(oldHodId);
        if (oldHod && oldHod.role === 'hod') {
          oldHod.role = 'teacher';
          oldHod.tokenVersion = (oldHod.tokenVersion || 0) + 1;
          await oldHod.save({ validateBeforeSave: false });
        }
      }
      await cacheService.del([oldHodId, newHodId].filter(Boolean).map((id) => `cache:user:${id}`));

      if (newHod) {
        newHod.role = 'hod';
        newHod.departmentId = department._id;
        newHod.tokenVersion = (newHod.tokenVersion || 0) + 1;
        await newHod.save({ validateBeforeSave: false });
        department.hodId = newHod._id;
      } else {
        department.hodId = null;
      }
    }
  }

  await department.save();
  await cacheService.delPattern('cache:departments:*');
  return getDepartmentById(deptId);
};

const deleteDepartment = async (deptId) => {
  const department = await Department.findById(deptId);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const activeMembers = await User.countDocuments({
    departmentId: deptId,
    isActive: true,
  });

  if (activeMembers > 0) {
    throw new ApiError(
      400,
      `Cannot delete department "${department.name}" because it still has ${activeMembers} active member(s). Move or deactivate members first.`
    );
  }

  department.isActive = false;
  await department.save();
  await cacheService.delPattern('cache:departments:*');

  return { success: true, message: `Department "${department.name}" deactivated successfully.` };
};

module.exports = {
  createDepartment,
  createDepartmentWithHod,
  createDepartmentsBatch,
  resendHodCredentials,
  listDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
};
