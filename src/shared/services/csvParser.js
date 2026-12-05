const { parse } = require('csv-parse/sync');
const { ROLES } = require('../utils/constants');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const ALLOWED_ROLES = [
  ROLES.STUDENT,
  ROLES.TEACHER,
  ROLES.HOD,
  ROLES.COLLEGE_ADMIN,
];

/**
 * Normalizes header keys to standard names
 */
const normalizeHeader = (header) => {
  const clean = header.toLowerCase().replace(/[\s_-]/g, '');
  if (clean === 'email') return 'email';
  if (clean === 'role') return 'role';
  if (clean === 'fullname' || clean === 'name') return 'fullName';
  if (clean === 'rollnumber' || clean === 'rollno' || clean === 'roll') return 'rollNumber';
  if (
    clean === 'department' ||
    clean === 'dept' ||
    clean === 'departmentcode' ||
    clean === 'deptcode'
  )
    return 'department';
  if (
    clean === 'passingyear' ||
    clean === 'year' ||
    clean === 'batch' ||
    clean === 'graduationyear'
  )
    return 'passingYear';
  if (clean === 'section' || clean === 'sec') return 'section';
  return header.trim();
};

/**
 * Parses and validates CSV content.
 * Expected columns: email, role, fullName, rollNumber (optional)
 *
 * @param {Buffer|string} csvBuffer
 * @returns {{ validRows: Array, errors: Array, duplicatesInCsv: Array }}
 */
const MAX_CSV_ROWS = 5000;

const parseAuthorizedEmailsCsv = (csvBuffer) => {
  let records;
  try {
    records = parse(csvBuffer, {
      columns: (headers) => headers.map(normalizeHeader),
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    });
  } catch (err) {
    throw new Error(`CSV Parsing failed: ${err.message}`);
  }
  if (records.length > MAX_CSV_ROWS) {
    throw new Error(`CSV exceeds maximum allowed limit of ${MAX_CSV_ROWS} rows.`);
  }

  const validRows = [];
  const errors = [];
  const duplicatesInCsv = [];
  const seenEmails = new Set();

  records.forEach((row, index) => {
    const rowNum = index + 2; // +1 for 0-index, +1 for header line
    const email = (row.email || '').toLowerCase().trim();
    const role = (row.role || '').toLowerCase().trim();
    const fullName = sanitizeCell(row.fullName || '');
    const rollNumber = sanitizeCell(row.rollNumber || '') || null;
    const department = sanitizeCell(row.department || '') || null;
    const passingYear = row.passingYear ? parseInt(row.passingYear, 10) : null;
    const section = sanitizeCell(row.section || '').toUpperCase() || null;

    // Missing email
    if (!email) {
      errors.push({ row: rowNum, email: null, reason: 'Missing email address' });
      return;
    }

    // Invalid email format
    if (!EMAIL_REGEX.test(email)) {
      errors.push({ row: rowNum, email, reason: 'Invalid email format' });
      return;
    }

    // Duplicate within CSV itself
    if (seenEmails.has(email)) {
      duplicatesInCsv.push(email);
      errors.push({ row: rowNum, email, reason: 'Duplicate email within CSV' });
      return;
    }
    seenEmails.add(email);

    // Missing or invalid role
    if (!role || !ALLOWED_ROLES.includes(role)) {
      errors.push({
        row: rowNum,
        email,
        reason: `Invalid or missing role. Allowed: ${ALLOWED_ROLES.join(', ')}`,
      });
      return;
    }

    // Missing full name
    if (!fullName) {
      errors.push({ row: rowNum, email, reason: 'Missing full name' });
      return;
    }

    validRows.push({
      email,
      role,
      fullName,
      rollNumber,
      department,
      passingYear,
      section,
    });
  });

  return { validRows, errors, duplicatesInCsv };
};

/**
 * Clean cell content and sanitize formula injection (=, +, -, @)
 */
const sanitizeCell = (val) => {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  if (/^[=+\-@]/.test(trimmed)) {
    return trimmed.replace(/^[=+\-@]+/, '').trim();
  }
  return trimmed;
};

/**
 * Parses HOD bulk upload CSV for either 'teacher' or 'student'.
 * Role is strictly enforced by expectedRole parameter, ignoring any role column in CSV.
 */
const parseHodCsv = (csvBuffer, expectedRole = 'student') => {
  let records;
  try {
    records = parse(csvBuffer, {
      columns: (headers) => headers.map(normalizeHeader),
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    });
  } catch (err) {
    throw new Error(`CSV Parsing failed: ${err.message}`);
  }
  if (records.length > MAX_CSV_ROWS) {
    throw new Error(`CSV exceeds maximum allowed limit of ${MAX_CSV_ROWS} rows.`);
  }

  const validRows = [];
  const errors = [];
  const duplicatesInCsv = [];
  const seenEmails = new Set();

  records.forEach((row, index) => {
    const rowNum = index + 2;
    const email = (sanitizeCell(row.email) || '').toLowerCase().trim();
    const fullName = sanitizeCell(row.fullName) || '';
    const rollNumber = sanitizeCell(row.rollNumber) || null;
    const passingYear = row.passingYear ? parseInt(sanitizeCell(row.passingYear), 10) : null;
    const section = (sanitizeCell(row.section) || '').toUpperCase() || null;

    if (!email) {
      errors.push({ row: rowNum, email: null, reason: 'Missing email address' });
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      errors.push({ row: rowNum, email, reason: 'Invalid email format' });
      return;
    }

    if (seenEmails.has(email)) {
      duplicatesInCsv.push(email);
      errors.push({ row: rowNum, email, reason: 'Duplicate email within CSV' });
      return;
    }
    seenEmails.add(email);

    validRows.push({
      email,
      role: expectedRole,
      fullName,
      rollNumber,
      passingYear: isNaN(passingYear) ? null : passingYear,
      section,
    });
  });

  return { validRows, errors, duplicatesInCsv };
};

module.exports = {
  parseAuthorizedEmailsCsv,
  parseHodCsv,
};
