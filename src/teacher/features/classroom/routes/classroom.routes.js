const express = require('express');
const router = express.Router();
const { getStudents, getStudentRankings } = require('../controllers/classroom.controller');

router.get('/students', getStudents);
router.get('/students/rankings', getStudentRankings);

module.exports = router;

