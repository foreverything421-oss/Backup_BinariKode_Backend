const router = require('express').Router();
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');
const service = require('../services/globalQuestion.service');
const writeGuard = require('../middleware/classificationWriteGuard');

router.get('/', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await service.list(req.platformUser, req.query)))));
router.post('/', writeGuard, asyncHandler(async (req, res) => res.status(201).json(new ApiResponse(201, await service.create(req.platformUser, req.body)))));
router.get('/:id', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await service.get(req.platformUser, req.params.id)))));
router.get('/:id/validation', asyncHandler(async (req, res) => {
  await service.get(req.platformUser, req.params.id);
  const records = await require('../services/questionValidation.service').getValidationSummaries({ masterQuestionId: req.params.id });
  res.json(new ApiResponse(200, { records }));
}));
router.patch('/:id', writeGuard, asyncHandler(async (req, res) => res.json(new ApiResponse(200, await service.update(req.platformUser, req.params.id, req.body)))));
router.put('/:id/availability/:collegeId', writeGuard, asyncHandler(async (req, res) => res.json(new ApiResponse(200,
  await service.setAvailability(req.platformUser, req.params.id, req.params.collegeId, req.body)))));
module.exports = router;
