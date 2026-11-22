const allowlistService = require('../services/allowlist.service');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const asyncHandler = require('../../../../shared/utils/asyncHandler');

/**
 * POST /api/v1/admin/authorized-emails/import
 */
const importAuthorizedEmails = asyncHandler(async (req, res) => {
  const result = await allowlistService.importCsvEmails(req.file ? req.file.buffer : null, req.user._id);
  return res.status(200).json(
    new ApiResponse(
      200,
      result,
      `Successfully imported ${result.inserted} email(s).`
    )
  );
});

/**
 * POST /api/v1/admin/authorized-emails
 */
const addAuthorizedEmail = asyncHandler(async (req, res) => {
  const { email, role, fullName, rollNumber, departmentId, passingYear, section } = req.body;
  const doc = await allowlistService.createAuthorizedEmail({
    email,
    role,
    fullName,
    rollNumber,
    departmentId,
    passingYear,
    section,
    invitedBy: req.user._id,
  });
  return res.status(201).json(new ApiResponse(201, doc, 'Authorized email added successfully.'));
});

/**
 * GET /api/v1/admin/authorized-emails
 */
const getAuthorizedEmails = asyncHandler(async (req, res) => {
  const result = await allowlistService.listAuthorizedEmails(req.query);
  return res.status(200).json(
    new ApiResponse(200, result, 'Authorized emails retrieved successfully.')
  );
});

/**
 * PATCH /api/v1/admin/authorized-emails/:id
 */
const updateAuthorizedEmail = asyncHandler(async (req, res) => {
  const updated = await allowlistService.updateAuthorizedEmailById(req.params.id, req.body);
  return res
    .status(200)
    .json(new ApiResponse(200, updated, 'Authorized email updated successfully.'));
});

/**
 * DELETE /api/v1/admin/authorized-emails/:id
 */
const deleteAuthorizedEmail = asyncHandler(async (req, res) => {
  await allowlistService.deleteAuthorizedEmailById(req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, null, 'Authorized email deleted successfully.'));
});

module.exports = {
  importAuthorizedEmails,
  addAuthorizedEmail,
  getAuthorizedEmails,
  updateAuthorizedEmail,
  deleteAuthorizedEmail,
};

