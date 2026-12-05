const crypto = require('crypto');
const Department = require('../../models/Department');
const College = require('../../models/College');
const User = require('../../models/User');
const Batch = require('../../models/Batch');
const Question = require('../../models/Question');
const Assessment = require('../../models/Assessment');
const AuthorizedEmail = require('../../models/AuthorizedEmail');
const ApiError = require('../../shared/utils/ApiError');
const cacheService = require('../../shared/services/cacheService');
const { escapeRegExp } = require('../../shared/utils/regex');
const { parseAuthorizedEmailsCsv, parseHodCsv } = require('../../shared/services/csvParser');
const { sendTeacherInvitationEmail, sendStudentInvitationEmail } = require('../../shared/services/emailService');
const { checkStudentBatchQuota, notifySeatThresholds } = require('../../shared/services/usageMeter');

const invalidateDeptCaches = async (departmentId) => {
  if (!departmentId) return;
  await cacheService.delPattern(`cache:dept:*:${departmentId}*`);
  await cacheService.delPattern('cache:classroom:roster:*');
  await cacheService.delPattern('cache:admin:users:*');
  await cacheService.delPattern('cache:admin:stats:*');
  await cacheService.delPattern('cache:departments:*');
};

const getDepartmentOverview = async (departmentId) => {
  const cacheKey = `cache:dept:overview:${departmentId}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const department = await Department.findById(departmentId)
      .populate('hodId', 'fullName email role rollNumber')
      .lean();

    if (!department) {
      throw new ApiError(404, 'Department not found.');
    }

    const [
      teacherCount,
      studentCount,
      batches,
      questionCount,
      assessmentCount,
    ] = await Promise.all([
      User.countDocuments({ departmentId, role: { $in: ['teacher', 'hod'] }, isActive: true }),
      User.countDocuments({ departmentId, role: 'student', isActive: true }),
      Batch.find({ departmentId }).sort({ passingYear: 1 }).lean(),
      Question.countDocuments({ departmentId }),
      Assessment.countDocuments({ departmentId }),
    ]);

    return {
      department,
      metrics: {
        teacherCount,
        studentCount,
        questionCount,
        assessmentCount,
      },
      batches,
    };
  });
};

const listDepartmentTeachers = async (departmentId) => {
  const cacheKey = `cache:dept:teachers:${departmentId}`;
  return cacheService.remember(cacheKey, 60, async () => {
    return User.find({
      departmentId,
      role: { $in: ['teacher', 'hod'] },
      isActive: true,
    })
      .select('fullName email role rollNumber createdAt lastLoginAt')
      .sort({ fullName: 1 })
      .lean();
  });
};

const listDepartmentStudents = async (departmentId, query = {}) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = Math.min(parseInt(query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const cacheKey = `cache:dept:students:${departmentId}:${page}:${limit}:${query.passingYear || ''}:${query.section || ''}:${query.isActive !== undefined ? query.isActive : 'all'}:${query.search || ''}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const filter = {
      departmentId,
      role: 'student',
    };

    if (query.passingYear) {
      filter.passingYear = parseInt(query.passingYear, 10);
    }

    if (query.section) {
      filter.section = query.section.toString().toUpperCase().trim();
    }

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true' || query.isActive === true;
    }

    if (query.search) {
      const searchRegex = new RegExp(escapeRegExp(String(query.search)), 'i');
      filter.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { rollNumber: searchRegex },
      ];
    }

    const [students, total] = await Promise.all([
      User.find(filter)
        .select('fullName email rollNumber passingYear section isActive createdAt lastLoginAt')
        .sort({ rollNumber: 1, fullName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return {
      students,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  });
};

const inviteDepartmentMember = async ({
  departmentId,
  email,
  role,
  fullName,
  rollNumber,
  passingYear,
  section,
  invitedBy,
}) => {
  const normalizedEmail = (email || '').toLowerCase().trim();
  const normalizedRole = (role || '').toLowerCase().trim();

  if (!['teacher', 'student'].includes(normalizedRole)) {
    throw new ApiError(400, 'HOD can only invite members with role "teacher" or "student".');
  }

  const existing = await AuthorizedEmail.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, `Email "${normalizedEmail}" is already authorized.`);
  }

  const authorized = await AuthorizedEmail.create({
    departmentId,
    email: normalizedEmail,
    role: normalizedRole,
    fullName: (fullName || '').trim(),
    rollNumber: rollNumber ? rollNumber.trim() : null,
    passingYear: passingYear ? parseInt(passingYear, 10) : null,
    section: section ? section.trim().toUpperCase() : null,
    invitedBy,
    isActive: true,
  });

  await invalidateDeptCaches(departmentId);
  return authorized;
};

const importDepartmentStudentsCsv = async ({ departmentId, collegeId, fileBuffer, invitedBy }) => {
  if (!fileBuffer) {
    throw new ApiError(400, 'Please upload a CSV file.');
  }

  const department = await Department.findById(departmentId).lean();
  if (!department) throw new ApiError(404, 'Department not found.');

  const targetCollegeId = collegeId || department.collegeId;
  const college = await College.findById(targetCollegeId).lean();
  if (!college) throw new ApiError(404, 'College not found.');

  const hodUser = await User.findById(invitedBy).lean();
  const hodName = hodUser ? hodUser.fullName : 'Department HOD';

  const { validRows, errors, duplicatesInCsv } = parseHodCsv(fileBuffer, 'student');
  if (validRows.length === 0 && errors.length === 0) {
    throw new ApiError(400, 'Uploaded CSV is empty.');
  }

  const emailsToCheck = validRows.map((r) => r.email);
  const [existingAuthDocs, existingUsers] = await Promise.all([
    AuthorizedEmail.find({ collegeId: targetCollegeId, email: { $in: emailsToCheck } }).select('email').lean(),
    User.find({ email: { $in: emailsToCheck } }).select('email').lean(),
  ]);

  const existingDbEmails = new Set([
    ...existingAuthDocs.map((d) => d.email),
    ...existingUsers.map((u) => u.email),
  ]);

  const duplicatesInDb = [];
  const rowsToInsert = [];
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  validRows.forEach((row) => {
    if (existingDbEmails.has(row.email)) {
      duplicatesInDb.push(row.email);
    } else {
      const invitationToken = crypto.randomBytes(32).toString('hex');
      const invitationExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      rowsToInsert.push({
        collegeId: targetCollegeId,
        departmentId,
        email: row.email,
        role: 'student',
        fullName: row.fullName || '',
        rollNumber: row.rollNumber || null,
        passingYear: row.passingYear || null,
        section: row.section || null,
        status: 'invited',
        isActive: true,
        provisioned: false,
        invitationToken,
        invitationSentAt: new Date(),
        invitationExpiresAt,
        invitedBy,
      });
    }
  });

  // Enforce college student plan quota (active students + pending invites + this batch)
  if (rowsToInsert.length > 0) {
    await checkStudentBatchQuota(targetCollegeId, rowsToInsert.length);
  }

  let insertedCount = 0;
  if (rowsToInsert.length > 0) {
    const inserted = await AuthorizedEmail.insertMany(rowsToInsert);
    insertedCount = inserted.length;
    await cacheService.delPattern('cache:dept:*');
    await cacheService.delPattern('cache:classroom:roster:*');
    notifySeatThresholds(targetCollegeId);
    await cacheService.delPattern('cache:dept:*');
    await cacheService.delPattern('cache:classroom:roster:*');

    // Student invitation email dispatch paused to conserve Brevo free-tier quota (300 emails/day)
    console.log(`✓ Bulk student authorized in DB: ${rowsToInsert.length} students (email dispatch paused for Brevo free tier)`);
  }

  const allDuplicates = Array.from(new Set([...duplicatesInCsv, ...duplicatesInDb]));
  await invalidateDeptCaches(departmentId);
  return {
    totalRows: validRows.length + errors.length,
    inserted: insertedCount,
    duplicates: allDuplicates.length,
    duplicateEmails: allDuplicates,
    errors,
  };
};

/**
 * Bulk import teachers from CSV file uploaded by HOD.
 */
const importDepartmentTeachersCsv = async ({ departmentId, collegeId, fileBuffer, invitedBy }) => {
  if (!fileBuffer) {
    throw new ApiError(400, 'Please upload a CSV file.');
  }

  const department = await Department.findById(departmentId).lean();
  if (!department) throw new ApiError(404, 'Department not found.');

  const targetCollegeId = collegeId || department.collegeId;
  const college = await College.findById(targetCollegeId).lean();
  if (!college) throw new ApiError(404, 'College not found.');

  const hodUser = await User.findById(invitedBy).lean();
  const hodName = hodUser ? hodUser.fullName : 'Department HOD';

  const { validRows, errors, duplicatesInCsv } = parseHodCsv(fileBuffer, 'teacher');
  if (validRows.length === 0 && errors.length === 0) {
    throw new ApiError(400, 'Uploaded CSV is empty.');
  }

  const emailsToCheck = validRows.map((r) => r.email);
  const [existingAuthDocs, existingUsers] = await Promise.all([
    AuthorizedEmail.find({ collegeId: targetCollegeId, email: { $in: emailsToCheck } }).select('email').lean(),
    User.find({ email: { $in: emailsToCheck } }).select('email').lean(),
  ]);

  const existingDbEmails = new Set([
    ...existingAuthDocs.map((d) => d.email),
    ...existingUsers.map((u) => u.email),
  ]);

  const duplicatesInDb = [];
  const rowsToInsert = [];
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  validRows.forEach((row) => {
    if (existingDbEmails.has(row.email)) {
      duplicatesInDb.push(row.email);
    } else {
      const invitationToken = crypto.randomBytes(32).toString('hex');
      const invitationExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      rowsToInsert.push({
        collegeId: targetCollegeId,
        departmentId,
        email: row.email,
        role: 'teacher',
        fullName: row.fullName || '',
        status: 'invited',
        isActive: true,
        provisioned: false,
        invitationToken,
        invitationSentAt: new Date(),
        invitationExpiresAt,
        invitedBy,
      });
    }
  });

  let insertedCount = 0;
  if (rowsToInsert.length > 0) {
    const inserted = await AuthorizedEmail.insertMany(rowsToInsert);
    insertedCount = inserted.length;
    await cacheService.delPattern('cache:dept:*');
    await cacheService.delPattern('cache:classroom:roster:*');

    Promise.allSettled(
      rowsToInsert.map((row) =>
        sendTeacherInvitationEmail({
          teacherEmail: row.email,
          hodName,
          departmentName: department.name,
          collegeName: college.name,
          collegeCode: college.code,
          registerUrl: `${clientUrl}/register?email=${encodeURIComponent(row.email)}&inviteToken=${row.invitationToken}`,
        })
      )
    ).then((results) => {
      const dispatched = results.filter((r) => r.status === 'fulfilled').length;
      console.log(`✓ Bulk teacher invitations dispatched: ${dispatched}/${rowsToInsert.length}`);
    });
  }

  const allDuplicates = Array.from(new Set([...duplicatesInCsv, ...duplicatesInDb]));
  await invalidateDeptCaches(departmentId);
  return {
    totalRows: validRows.length + errors.length,
    inserted: insertedCount,
    duplicates: allDuplicates.length,
    duplicateEmails: allDuplicates,
    errors,
  };
};

/**
 * Invite student using email (and optional student info), dispatched by HOD.
 */
const inviteDepartmentStudent = async ({
  departmentId,
  collegeId,
  email,
  fullName,
  rollNumber,
  passingYear,
  section,
  invitedBy,
}) => {
  const normalizedEmail = (email || '').toLowerCase().trim();
  if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  const department = await Department.findById(departmentId).lean();
  if (!department) throw new ApiError(404, 'Department not found.');

  const targetCollegeId = collegeId || department.collegeId;
  const college = await College.findById(targetCollegeId).lean();
  if (!college) throw new ApiError(404, 'College not found.');

  const hodUser = await User.findById(invitedBy).lean();
  const hodName = hodUser ? hodUser.fullName : 'Department HOD';

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();
  if (existingUser) {
    throw new ApiError(409, `A user with email "${normalizedEmail}" is already registered on BinariKode.`);
  }

  const existingAuth = await AuthorizedEmail.findOne({
    collegeId: targetCollegeId,
    email: normalizedEmail,
  });

  const invitationToken = crypto.randomBytes(32).toString('hex');
  const invitationExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const registerUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?email=${encodeURIComponent(normalizedEmail)}&inviteToken=${invitationToken}`;

  let authorizedRecord = null;
  if (existingAuth) {
    if (existingAuth.provisioned) {
      throw new ApiError(409, `An account with email "${normalizedEmail}" is already registered.`);
    }
    if (existingAuth.departmentId && existingAuth.departmentId.toString() !== departmentId.toString()) {
      throw new ApiError(409, `Email "${normalizedEmail}" is already authorized under another department.`);
    }

    // A live pending invite already holds a seat; anything else needs a free one
    const holdsSeat =
      existingAuth.status === 'invited' &&
      existingAuth.isActive !== false &&
      existingAuth.invitationExpiresAt > new Date();
    if (!holdsSeat) await checkStudentBatchQuota(targetCollegeId, 1);

    existingAuth.role = 'student';
    existingAuth.departmentId = departmentId;
    existingAuth.status = 'invited';
    existingAuth.isActive = true;
    existingAuth.fullName = (fullName || existingAuth.fullName || '').trim();
    existingAuth.rollNumber = rollNumber ? rollNumber.trim() : existingAuth.rollNumber;
    existingAuth.passingYear = passingYear ? parseInt(passingYear, 10) : existingAuth.passingYear;
    existingAuth.section = section ? section.trim().toUpperCase() : existingAuth.section;
    existingAuth.invitationToken = invitationToken;
    existingAuth.invitationSentAt = new Date();
    existingAuth.invitationExpiresAt = invitationExpiresAt;
    existingAuth.invitedBy = invitedBy;
    await existingAuth.save();
    authorizedRecord = existingAuth;
  } else {
    await checkStudentBatchQuota(targetCollegeId, 1);
    authorizedRecord = await AuthorizedEmail.create({
      collegeId: targetCollegeId,
      departmentId,
      email: normalizedEmail,
      role: 'student',
      fullName: (fullName || '').trim(),
      rollNumber: rollNumber ? rollNumber.trim() : null,
      passingYear: passingYear ? parseInt(passingYear, 10) : null,
      section: section ? section.trim().toUpperCase() : null,
      status: 'invited',
      isActive: true,
      provisioned: false,
      invitationToken,
      invitationSentAt: new Date(),
      invitationExpiresAt,
      invitedBy,
    });
  }

  // Student invitation email dispatch paused to conserve Brevo free-tier quota (300 emails/day)
  console.log(`✓ Student authorized in DB: ${normalizedEmail} (email invite paused for Brevo quota)`);
  notifySeatThresholds(targetCollegeId);
  await invalidateDeptCaches(departmentId);

  return {
    id: authorizedRecord._id,
    email: authorizedRecord.email,
    role: authorizedRecord.role,
    status: authorizedRecord.status,
    fullName: authorizedRecord.fullName,
    rollNumber: authorizedRecord.rollNumber,
    passingYear: authorizedRecord.passingYear,
    section: authorizedRecord.section,
    invitationSentAt: authorizedRecord.invitationSentAt,
    invitationExpiresAt: authorizedRecord.invitationExpiresAt,
  };
};

/**
 * List pending student invitations for the department.
 */
const listDepartmentStudentInvitations = async (departmentId) => {
  return AuthorizedEmail.find({
    departmentId,
    role: 'student',
    status: 'invited',
    provisioned: false,
    isActive: true,
  })
    .select('email role status fullName rollNumber passingYear section invitationSentAt invitationExpiresAt createdAt')
    .sort({ createdAt: -1 })
    .lean();
};

/**
 * Revoke a pending student invitation.
 */
const revokeDepartmentStudentInvitation = async ({ departmentId, invitationId }) => {
  const invitation = await AuthorizedEmail.findOne({
    _id: invitationId,
    departmentId,
    role: 'student',
  });

  if (!invitation) {
    throw new ApiError(404, 'Invitation not found.');
  }

  if (invitation.provisioned) {
    throw new ApiError(400, 'Cannot revoke an invitation that has already been registered.');
  }

  invitation.status = 'revoked';
  invitation.isActive = false;
  await invitation.save();
  await invalidateDeptCaches(departmentId);

  return { success: true, message: 'Student invitation successfully revoked.' };
};

/**
 * Resend a pending student invitation.
 */
const resendDepartmentStudentInvitation = async ({ departmentId, invitationId, invitedBy }) => {
  const invitation = await AuthorizedEmail.findOne({
    _id: invitationId,
    departmentId,
    role: 'student',
    status: 'invited',
    provisioned: false,
  });

  if (!invitation) {
    throw new ApiError(404, 'Pending invitation not found.');
  }

  const now = Date.now();
  if (invitation.invitationSentAt) {
    const elapsed = now - new Date(invitation.invitationSentAt).getTime();
    if (elapsed < 60000) {
      const waitSeconds = Math.ceil((60000 - elapsed) / 1000);
      throw new ApiError(429, `Please wait ${waitSeconds}s before resending the invitation.`);
    }
  }

  const department = await Department.findById(departmentId).lean();
  const college = await College.findById(invitation.collegeId).lean();
  const hodUser = await User.findById(invitedBy).lean();
  const hodName = hodUser ? hodUser.fullName : 'Department HOD';

  const invitationToken = crypto.randomBytes(32).toString('hex');
  invitation.invitationToken = invitationToken;
  invitation.invitationSentAt = new Date();
  invitation.invitationExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await invitation.save();

  const registerUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?email=${encodeURIComponent(invitation.email)}&inviteToken=${invitationToken}`;

  // Student invitation email dispatch paused to conserve Brevo free-tier quota (300 emails/day)
  console.log(`✓ Student invitation token refreshed for ${invitation.email} (email invite paused for Brevo quota)`);

  return {
    success: true,
    message: `Invitation record refreshed for ${invitation.email}. (Email dispatch paused to conserve daily quota)`,
    invitationSentAt: invitation.invitationSentAt,
  };
};

/**
 * Invite teacher using email only, dispatched by HOD.
 */
const inviteDepartmentTeacher = async ({
  departmentId,
  collegeId,
  email,
  invitedBy,
}) => {
  const normalizedEmail = (email || '').toLowerCase().trim();
  if (!normalizedEmail || !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  // 1. Fetch Department & College details
  const department = await Department.findById(departmentId).lean();
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const college = await College.findById(collegeId || department.collegeId).lean();
  if (!college) {
    throw new ApiError(404, 'College not found.');
  }

  const hodUser = await User.findById(invitedBy).lean();
  const hodName = hodUser ? hodUser.fullName : 'Department HOD';

  // 2. Check if user already exists
  const existingUser = await User.findOne({ email: normalizedEmail }).lean();
  if (existingUser) {
    throw new ApiError(409, `A user with email "${normalizedEmail}" is already registered on BinariKode.`);
  }

  // 3. Check AuthorizedEmail table
  const existingAuth = await AuthorizedEmail.findOne({
    collegeId: college._id,
    email: normalizedEmail,
  });

  const invitationToken = crypto.randomBytes(32).toString('hex');
  const invitationExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const registerUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?email=${encodeURIComponent(normalizedEmail)}&inviteToken=${invitationToken}`;

  let authorizedRecord = null;

  if (existingAuth) {
    if (existingAuth.provisioned) {
      throw new ApiError(409, `An account with email "${normalizedEmail}" is already registered.`);
    }

    if (existingAuth.departmentId && existingAuth.departmentId.toString() !== departmentId.toString()) {
      throw new ApiError(409, `Email "${normalizedEmail}" is already authorized under another department.`);
    }

    // Refresh existing invitation
    existingAuth.role = 'teacher';
    existingAuth.departmentId = departmentId;
    existingAuth.status = 'invited';
    existingAuth.isActive = true;
    existingAuth.invitationToken = invitationToken;
    existingAuth.invitationSentAt = new Date();
    existingAuth.invitationExpiresAt = invitationExpiresAt;
    existingAuth.invitedBy = invitedBy;
    await existingAuth.save();
    authorizedRecord = existingAuth;
  } else {
    // Create new invitation
    authorizedRecord = await AuthorizedEmail.create({
      collegeId: college._id,
      departmentId,
      email: normalizedEmail,
      role: 'teacher',
      fullName: '',
      status: 'invited',
      isActive: true,
      provisioned: false,
      invitationToken,
      invitationSentAt: new Date(),
      invitationExpiresAt,
      invitedBy,
    });
  }

  // 4. Dispatch branded invitation email
  await sendTeacherInvitationEmail({
    teacherEmail: normalizedEmail,
    hodName,
    departmentName: department.name,
    collegeName: college.name,
    collegeCode: college.code,
    registerUrl,
  });

  await invalidateDeptCaches(departmentId);

  return {
    id: authorizedRecord._id,
    email: authorizedRecord.email,
    role: authorizedRecord.role,
    status: authorizedRecord.status,
    invitationSentAt: authorizedRecord.invitationSentAt,
    invitationExpiresAt: authorizedRecord.invitationExpiresAt,
  };
};

/**
 * List pending invitations for the department.
 */
const listDepartmentInvitations = async (departmentId) => {
  return AuthorizedEmail.find({
    departmentId,
    role: 'teacher',
    status: 'invited',
    provisioned: false,
    isActive: true,
  })
    .select('email role status invitationSentAt invitationExpiresAt createdAt')
    .sort({ createdAt: -1 })
    .lean();
};

/**
 * Revoke a pending teacher invitation.
 */
const revokeDepartmentInvitation = async ({ departmentId, invitationId }) => {
  const invitation = await AuthorizedEmail.findOne({
    _id: invitationId,
    departmentId,
    role: 'teacher',
  });

  if (!invitation) {
    throw new ApiError(404, 'Invitation not found.');
  }

  if (invitation.provisioned) {
    throw new ApiError(400, 'Cannot revoke an invitation that has already been registered.');
  }

  invitation.status = 'revoked';
  invitation.isActive = false;
  await invitation.save();
  await invalidateDeptCaches(departmentId);

  return { success: true, message: 'Invitation successfully revoked.' };
};

/**
 * Resend a pending teacher invitation.
 */
const resendDepartmentInvitation = async ({ departmentId, invitationId, invitedBy }) => {
  const invitation = await AuthorizedEmail.findOne({
    _id: invitationId,
    departmentId,
    role: 'teacher',
    status: 'invited',
    provisioned: false,
  });

  if (!invitation) {
    throw new ApiError(404, 'Pending invitation not found.');
  }

  // 60-second cooldown check to prevent spamming
  const now = Date.now();
  if (invitation.invitationSentAt) {
    const elapsed = now - new Date(invitation.invitationSentAt).getTime();
    if (elapsed < 60000) {
      const waitSeconds = Math.ceil((60000 - elapsed) / 1000);
      throw new ApiError(429, `Please wait ${waitSeconds}s before resending the invitation.`);
    }
  }

  const department = await Department.findById(departmentId).lean();
  const college = await College.findById(invitation.collegeId).lean();
  const hodUser = await User.findById(invitedBy).lean();
  const hodName = hodUser ? hodUser.fullName : 'Department HOD';

  const invitationToken = crypto.randomBytes(32).toString('hex');
  invitation.invitationToken = invitationToken;
  invitation.invitationSentAt = new Date();
  invitation.invitationExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await invitation.save();

  const registerUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?email=${encodeURIComponent(invitation.email)}&inviteToken=${invitationToken}`;

  await sendTeacherInvitationEmail({
    teacherEmail: invitation.email,
    hodName,
    departmentName: department?.name || 'Department',
    collegeName: college?.name || 'College',
    collegeCode: college?.code || 'default',
    registerUrl,
  });

  return {
    success: true,
    message: `Invitation successfully re-dispatched to ${invitation.email}.`,
    invitationSentAt: invitation.invitationSentAt,
  };
};

/**
 * Update an enrolled student's details (fullName, rollNumber, passingYear, section, isActive) by HOD.
 */
const updateDepartmentStudent = async ({
  departmentId,
  collegeId,
  studentId,
  fullName,
  rollNumber,
  passingYear,
  section,
  isActive,
}) => {
  const filter = {
    _id: studentId,
    role: 'student',
    departmentId,
    isDeleted: { $ne: true },
  };
  if (collegeId) filter.collegeId = collegeId;

  const student = await User.findOne(filter);
  if (!student) {
    throw new ApiError(404, 'Student not found in your department.');
  }

  if (fullName !== undefined) {
    const cleanName = String(fullName).trim();
    if (!cleanName || cleanName.length < 2) {
      throw new ApiError(400, 'Full name must be at least 2 characters.');
    }
    student.fullName = cleanName;
  }

  if (rollNumber !== undefined) {
    const cleanRoll = rollNumber === null ? '' : String(rollNumber).trim();
    student.rollNumber = cleanRoll || null;
  }

  if (passingYear !== undefined) {
    if (passingYear === null || passingYear === '') {
      student.passingYear = null;
    } else {
      const yr = Number(passingYear);
      if (isNaN(yr) || yr < 2000 || yr > 2100) {
        throw new ApiError(400, 'Invalid batch / passing year.');
      }
      student.passingYear = yr;
    }
  }

  if (section !== undefined) {
    const cleanSec = section === null ? '' : String(section).trim().toUpperCase();
    student.section = cleanSec || null;
  }

  if (isActive !== undefined) {
    student.isActive = Boolean(isActive);
  }

  student.isProfileComplete = Boolean(
    student.fullName && student.rollNumber && student.passingYear && student.section
  );

  await student.save();

  // Keep allowlist record in sync if present
  await AuthorizedEmail.updateOne(
    { collegeId: student.collegeId, email: student.email },
    {
      $set: {
        fullName: student.fullName,
        rollNumber: student.rollNumber,
        passingYear: student.passingYear,
        section: student.section,
        ...(isActive !== undefined ? { isActive: student.isActive } : {}),
      },
    }
  );

  await invalidateDeptCaches(departmentId);
  await cacheService.del(`cache:user:${student._id}`); // deactivation must take effect immediately
  await cacheService.delPattern(`cache:student:dash:*:${student._id}*`);

  return student.toSafeObject ? student.toSafeObject() : student;
};

module.exports = {
  getDepartmentOverview,
  listDepartmentTeachers,
  listDepartmentStudents,
  inviteDepartmentMember,
  importDepartmentStudentsCsv,
  importDepartmentTeachersCsv,
  inviteDepartmentTeacher,
  listDepartmentInvitations,
  revokeDepartmentInvitation,
  resendDepartmentInvitation,
  inviteDepartmentStudent,
  listDepartmentStudentInvitations,
  revokeDepartmentStudentInvitation,
  resendDepartmentStudentInvitation,
  updateDepartmentStudent,
};
