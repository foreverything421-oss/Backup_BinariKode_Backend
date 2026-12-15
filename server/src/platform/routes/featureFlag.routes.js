const express = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');
const ApiError = require('../../shared/utils/ApiError');
const flags = require('../../shared/services/featureFlags.service');
const { publishCurriculumVersion } = require('../services/curriculumPublication.service');

const router = express.Router();
// Mounted after authenticatePlatform (super_admin JWT only). Re-checked here so the guard survives route reshuffling.
router.use((req, res, next) => (req.platformUser?.role === 'super_admin' || req.user?.role === 'super_admin' ? next() : next(new ApiError(403, 'Super admin only.'))));
const actor = req => ({ _id: req.platformUser._id, role: 'super_admin' });

router.get('/', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await flags.listFeatures()))));
router.get('/:key', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await flags.getStatus(req.params.key)))));
router.put('/:key', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await flags.updateFeature(req.params.key, req.body || {}, actor(req)), 'Feature configuration updated.'))));
router.post('/curricula/:blueprintId/publish', asyncHandler(async (req, res) =>
  res.json(new ApiResponse(200, await publishCurriculumVersion(req.params.blueprintId, actor(req)), 'Curriculum published.'))));


// Content review (same super-admin guard as above)
const review = require('../services/contentReview.service');
router.get('/review/items', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await review.list(req.query)))));
router.get('/review/items/:kind/:id', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await review.detail(req.params.kind, req.params.id)))));
const jobs = require('../services/contentReviewJobs.service');
router.post('/review/scan', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await jobs.startScan(req.body, actor(req))))));
router.post('/review/approve-batch', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await jobs.startApprove(req.body || {}, actor(req))))));
router.get('/review/jobs/:id', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await jobs.getJob(req.params.id, actor(req))))));
router.get('/review/report', asyncHandler(async (req, res) => { await jobs.streamReport(req.query, res); }));
router.get('/review/variants', asyncHandler(async (req, res) => res.json(new ApiResponse(200, { summary: await review.variantSummary(), samples: await review.variantSamples(Number(req.query.limit) || 6) }))));
router.post('/review/variants/approve', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await review.approveVariants(req.body || {}, actor(req)), 'Variant review recorded.'))));
router.post('/review/approve', asyncHandler(async (req, res) => res.json(new ApiResponse(200, await review.approve(req.body || {}, actor(req)), 'Review recorded.'))));

module.exports = router;
