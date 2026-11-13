const AuthorizedEmail = require('../../../../models/AuthorizedEmail');
const User = require('../../../../models/User');
const ApiError = require('../../../../shared/utils/ApiError');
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
  const duplicatesInDb = [];
  const rowsToInsert = [];

  validRows.forEach((row) => {
    if (existingDbEmails.has(row.email)) {
      duplicatesInDb.push(row.email);
    } else {
      rowsToInsert.push({
        ...row,
        invitedBy: userId,
        isActive: true,
      });
    }
  });

  let insertedCount = 0;
  if (rowsToInsert.length > 0) {
    const inserted = await AuthorizedEmail.insertMany(rowsToInsert);
    insertedCount = inserted.length;
  }

  const allDuplicates = Array.from(new Set([...duplicatesInCsv, ...duplicatesInDb]));

  return {
    inserted: insertedCount,
    duplicates: allDuplicates,
    errors,
    totalProcessed: validRows.length + errors.length,
  };
};

const createAuthorizedEmail = async ({ email, role, fullName, rollNumber, invitedBy }) => {
  const normalizedEmail = (email || '').toLowerCase().trim();

  const existing = await AuthorizedEmail.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, `Email ${normalizedEmail} is already on the authorized list.`);
  }

  return AuthorizedEmail.create({
    email: normalizedEmail,
    role,
    fullName: fullName.trim(),
    rollNumber: rollNumber ? rollNumber.trim() : null,
    invitedBy,
    isActive: true,
  });
};

const listAuthorizedEmails = async ({ page = 1, limit = 20, search, role, isActive }) => {
  const parsedPage = parseInt(page, 10) || 1;
  const parsedLimit = Math.min(parseInt(limit, 10) || 20, 100);
  const skip = (parsedPage - 1) * parsedLimit;

  const query = {};

  if (role) {
    query.role = role;
  }

  if (isActive !== undefined && isActive !== '') {
    query.isActive = isActive === 'true';
  }

  if (search) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { email: searchRegex },
      { fullName: searchRegex },
      { rollNumber: searchRegex },
    ];
  }

  const [authorizedEmails, total] = await Promise.all([
    AuthorizedEmail.find(query)
      .populate('invitedBy', 'fullName email')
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
};

const updateAuthorizedEmailById = async (id, updateData) => {
  const { isActive, fullName, rollNumber, role } = updateData;

  const authEntry = await AuthorizedEmail.findById(id);
  if (!authEntry) {
    throw new ApiError(404, 'Authorized email record not found.');
  }

  if (fullName !== undefined) authEntry.fullName = fullName.trim();
  if (rollNumber !== undefined) authEntry.rollNumber = rollNumber ? rollNumber.trim() : null;
  if (role !== undefined) authEntry.role = role;

  if (isActive !== undefined) {
    authEntry.isActive = Boolean(isActive);
    if (authEntry.isActive === false) {
      await User.updateOne({ email: authEntry.email }, { isActive: false });
    } else {
      await User.updateOne({ email: authEntry.email }, { isActive: true });
    }
  }

  await authEntry.save();
  return authEntry;
};

const deleteAuthorizedEmailById = async (id) => {
  const authEntry = await AuthorizedEmail.findById(id);
  if (!authEntry) {
    throw new ApiError(404, 'Authorized email record not found.');
  }

  await User.updateOne({ email: authEntry.email }, { isActive: false });
  await AuthorizedEmail.findByIdAndDelete(id);
  return true;
};

module.exports = {
  importCsvEmails,
  createAuthorizedEmail,
  listAuthorizedEmails,
  updateAuthorizedEmailById,
  deleteAuthorizedEmailById,
};

