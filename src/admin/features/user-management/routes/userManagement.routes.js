const express = require('express');
const router = express.Router();
const { getUsers, getUserAnalytics } = require('../controllers/userManagement.controller');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const { getStudentQuestionActivity } = require('../../../../shared/services/studentQuestionActivity');

router.get('/users', getUsers);
router.get('/users/:id/analytics', getUserAnalytics);
router.get('/users/:id/question-activity', asyncHandler(async (req, res) => {
  const data = await getStudentQuestionActivity(req.params.id, req.user, req.query);
  res.json(new ApiResponse(200, data));
}));

module.exports = router;

