const AuthorizedEmail = require('../../../../models/AuthorizedEmail');
const User = require('../../../../models/User');
require('../../../../models/College');
const Department = require('../../../../models/Department');
const ApiError = require('../../../../shared/utils/ApiError');
const cacheService = require('../../../../shared/services/cacheService');
const { parseAuthorizedEmailsCsv } = require('../../../../shared/services/csvParser');

const importCsvEmails = async (fileBuffer, userId) => {
  if (!fileBuffer) {
    throw new ApiError(400, 'Please upload a CSV file.');
  }

  const { validRows, errors, duplicatesInCsv } = parseAuthorizedEmailsCsv(fileBuffer);

  if (validRows.length === 0 && errors.length === 0) {
    throw new ApiError(400, 'Uploaded CSV is empty.');
  }

  const emailsToCheck = validRows.map((r) => r.email);
  const existingDocs = await AuthorizedEmail.find({
    email: { $in: emailsToCheck },
  }).select('email');

  const existingDbEmails = new Set(existingDocs.map((doc) => doc.email));

  // Resolve the CSV "department" column (department code) to this college's department ids
  const deptCodes = [...new Set(validRows.map((r) => r.department && r.department.toUpperCase()).filter(Boolean))];
  const depts = deptCodes.length ? await Department.find({ code: { $in: deptCodes } }).select('code').lean() : [];
  const deptIdByCode = new Map(depts.map((d) => [d.code, d._id]));
  const duplicatesInDb = [];
  const rowsToInsert = [];

  validRows.forEach((row) => {
    if (existingDbEmails.has(row.email)) {
      duplicatesInDb.push(row.email);
    } else {
      rowsToInsert.push({
        ...row,
        departmentId: (row.department && deptIdByCode.get(row.department.toUpperCase())) || null,
        invitedBy: userId,
        isActive: true,
      });
    }
  });

  let insertedCount = 0;
  if (rowsToInsert.length > 0) {
    const inserted = await AuthorizedEmail.insertMany(rowsToInsert);
    insertedCount = inserted.length;
    await cacheService.delPattern('cache:admin:allowlist:*');
  }

  const allDuplicates = Array.from(new Set([...duplicatesInCsv, ...duplicatesInDb]));

  return {
    inserted: insertedCount,
    duplicates: allDuplicates,
    errors,
    totalProcessed: validRows.length + errors.length,
  };
};

const createAuthorizedEmail = async ({
  email,
  role,
  fullName,
  rollNumber,
  departmentId,
  passingYear,
  section,
  invitedBy,
}) => {
  const normalizedEmail = (email || '').toLowerCase().trim();

  const existing = await AuthorizedEmail.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, `Email ${normalizedEmail} is already on the authorized list.`);
  }

  if (departmentId && !(await Department.exists({ _id: departmentId }))) {
    throw new ApiError(400, 'Department not found in your college.');
  }

  const created = await AuthorizedEmail.create({
    email: normalizedEmail,
    role,
    fullName: fullName.trim(),
    rollNumber: rollNumber ? rollNumber.trim() : null,
    departmentId: departmentId || null,
    passingYear: passingYear ? parseInt(passingYear, 10) : null,
    section: section ? section.trim().toUpperCase() : null,
    invitedBy,
    isActive: true,
  });

  await cacheService.delPattern('cache:admin:allowlist:*');
  return created;
};

const listAuthorizedEmails = async ({
  page = 1,
  limit = 20,
  search,
  role,
  departmentId,
  isActive,
  collegeId,
}) => {
  const parsedPage = parseInt(page, 10) || 1;
  const parsedLimit = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (parsedPage - 1) * parsedLimit;
  const { getTenantId } = require('../../../../shared/context/tenantContext');
  const { escapeRegExp } = require('../../../../shared/utils/regex');
  const effectiveTenant = collegeId || getTenantId() || 'platform';

  const cacheKey = `cache:admin:allowlist:${effectiveTenant}:${parsedPage}:${parsedLimit}:${role || 'all'}:${departmentId || 'all'}:${isActive !== undefined ? isActive : 'all'}:${search || ''}`;

  return cacheService.remember(cacheKey, 60, async () => {
    const query = {};

    if (collegeId) {
      query.collegeId = collegeId;
    }

    if (role) {
      query.role = role;
    }

    if (departmentId) {
      query.departmentId = departmentId;
    }

    if (isActive !== undefined && isActive !== '') {
      query.isActive = isActive === 'true';
    }

    if (search) {
      const safeSearch = escapeRegExp(search);
      if (safeSearch) {
        const searchRegex = new RegExp(safeSearch, 'i');
        query.$or = [
          { email: searchRegex },
          { fullName: searchRegex },
          { rollNumber: searchRegex },
        ];
      }
    }

    const [authorizedEmails, total] = await Promise.all([
      AuthorizedEmail.find(query)
        .populate('invitedBy', 'fullName email')
        .populate('departmentId', 'name code')
        .populate('collegeId', 'name code slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit),
      AuthorizedEmail.countDocuments(query),
    ]);

    return {
      authorizedEmails,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.ceil(total / parsedLimit) || 1,
      },
    };
  });
};

const updateAuthorizedEmailById = async (id, updateData) => {
  const { isActive, fullName, rollNumber, role } = updateData;

  const authEntry = await AuthorizedEmail.findById(id);
  if (!authEntry) {
    throw new ApiError(404, 'Authorized email record not found.');
  }

  if (fullName !== undefined) authEntry.fullName = fullName.trim();
  if (rollNumber !== undefined) authEntry.rollNumber = rollNumber ? rollNumber.trim() : null;
  if (role !== undefined) {
    if (role === 'super_admin') {
      throw new ApiError(403, 'Cannot assign super_admin role inside a tenant allowlist.');
    }
    authEntry.role = role;
  }

  let affectedUser = null;
  if (isActive !== undefined) {
    authEntry.isActive = Boolean(isActive);
    affectedUser = await User.findOne({ email: authEntry.email, role: { $ne: 'super_admin' } }).select('_id');
    if (affectedUser) {
      await User.updateOne({ _id: affectedUser._id }, { isActive: authEntry.isActive });
      await cacheService.del(`cache:user:${affectedUser._id}`);
    }
  }

  await authEntry.save();
  await cacheService.delPattern('cache:admin:allowlist:*');
  await cacheService.delPattern('cache:admin:users:*');
  await cacheService.delPattern('cache:classroom:roster:*');
  return authEntry;
};

const deleteAuthorizedEmailById = async (id) => {
  const authEntry = await AuthorizedEmail.findById(id);
  if (!authEntry) {
    throw new ApiError(404, 'Authorized email record not found.');
  }

  if (authEntry.role !== 'super_admin') {
    const targetUser = await User.findOne({ email: authEntry.email, role: { $ne: 'super_admin' } }).select('_id');
    if (targetUser) {
      await User.updateOne({ _id: targetUser._id }, { isActive: false });
      await cacheService.del(`cache:user:${targetUser._id}`);
    }
  }
  await AuthorizedEmail.findByIdAndDelete(id);
  await cacheService.delPattern('cache:admin:allowlist:*');
  await cacheService.delPattern('cache:admin:users:*');
  await cacheService.delPattern('cache:classroom:roster:*');
  return true;
};

module.exports = {
  importCsvEmails,
  createAuthorizedEmail,
  listAuthorizedEmails,
  updateAuthorizedEmailById,
  deleteAuthorizedEmailById,
};

