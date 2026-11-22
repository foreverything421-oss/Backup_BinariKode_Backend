const express = require('express');
const makeController = require('../controllers/notification.controller');
const { notificationLimiter } = require('../../shared/middleware/rateLimiter');

/** Builds a notification router for a caller type (college user or platform super admin). */
module.exports = (resolve) => {
  const c = makeController(resolve);
  const router = express.Router();
  router.use(notificationLimiter);
  router.get('/', c.list);
  router.get('/unread-count', c.unreadCount);
  router.get('/preferences', c.getPreferences);
  router.put('/preferences', c.setPreferences);
  router.post('/read-all', c.markAllRead);
  router.patch('/:id/read', c.markRead);
  router.delete('/:id', c.remove);
  return router;
};
