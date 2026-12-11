const express = require('express');
const router = express.Router();
const { getStudents, getStudentRankings } = require('../controllers/classroom.controller');
const authorize = require('../../../../shared/middleware/authorize');
const asyncHandler = require('../../../../shared/utils/asyncHandler');
const ApiResponse = require('../../../../shared/utils/ApiResponse');
const { getStudentQuestionActivity } = require('../../../../shared/services/studentQuestionActivity');

router.get('/students', getStudents);
router.get('/students/rankings', getStudentRankings);
router.get('/students/:id/question-activity', authorize('hod', 'college_admin'),
  asyncHandler(async (req, res) => {
    const data = await getStudentQuestionActivity(req.params.id, req.user, req.query);
    res.json(new ApiResponse(200, data));
  }));

module.exports = router;

