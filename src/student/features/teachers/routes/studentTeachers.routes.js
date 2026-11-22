const express = require('express');
const router = express.Router();
const { getTeachers, getTeacherDetail } = require('../controllers/studentTeachers.controller');

router.get('/teachers', getTeachers);
router.get('/teachers/:id', getTeacherDetail);

module.exports = router;
