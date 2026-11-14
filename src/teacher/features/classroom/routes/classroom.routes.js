const express = require('express');
const router = express.Router();
const { getStudents } = require('../controllers/classroom.controller');

router.get('/students', getStudents);

module.exports = router;

