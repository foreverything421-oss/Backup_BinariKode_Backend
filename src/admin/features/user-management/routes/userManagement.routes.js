const express = require('express');
const router = express.Router();
const { getUsers, getUserAnalytics } = require('../controllers/userManagement.controller');

router.get('/users', getUsers);
router.get('/users/:id/analytics', getUserAnalytics);

module.exports = router;

