const router = require('express').Router();
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiError = require('../../shared/utils/ApiError');
const ApiResponse = require('../../shared/utils/ApiResponse');
router.use(require('../../shared/middleware/authenticate'), require('../../shared/middleware/authorize')('college_admin'));
router.get('/', asyncHandler(async (req, res) => {
  if (req.tenant?.kind !== 'micro_hub') throw new ApiError(404, 'Micro Hub not found.');
  res.json(new ApiResponse(200, { _id: req.tenant._id, name: req.tenant.name, code: req.tenant.code, kind: 'micro_hub' }));
}));
module.exports = router;
