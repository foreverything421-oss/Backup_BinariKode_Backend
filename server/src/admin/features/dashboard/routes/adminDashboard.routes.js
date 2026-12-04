const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/adminDashboard.controller');

router.get('/stats', getStats);
router.get('/seats', async (req, res, next) => {
  try {
    const { getSeatUsage } = require('../../../../shared/services/usageMeter');
    const data = await getSeatUsage(req.user.collegeId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/rankings', async (req, res, next) => {
  try {
    const { getCollegeStudentRankings } = require('../../../../shared/services/rankingService');
    const data = await getCollegeStudentRankings(req.user.collegeId, req.query);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

