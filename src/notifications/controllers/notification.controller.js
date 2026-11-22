const svc = require('../../shared/services/notificationService');
const ApiError = require('../../shared/utils/ApiError');
const asyncHandler = require('../../shared/utils/asyncHandler');

/**
 * Builds the controller for a given caller type.
 * resolve(req) -> { id, kind } of the logged-in recipient.
 */
module.exports = (resolve) => {
  const who = (req) => {
    const r = resolve(req);
    if (!r?.id) throw new ApiError(401, 'Authentication required.');
    return r;
  };

  return {
    list: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      const [page, unread] = await Promise.all([
        svc.list(id, kind, {
          limit: req.query.limit,
          before: req.query.before,
          unreadOnly: req.query.unreadOnly === 'true',
        }),
        svc.unreadCount(id, kind),
      ]);
      res.json({ success: true, data: { ...page, unreadCount: unread } });
    }),

    unreadCount: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      res.json({ success: true, data: { unreadCount: await svc.unreadCount(id, kind) } });
    }),

    markRead: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      const ok = await svc.markRead(id, kind, req.params.id);
      if (!ok) throw new ApiError(404, 'Notification not found.');
      res.json({ success: true, data: { unreadCount: await svc.unreadCount(id, kind) } });
    }),

    getPreferences: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      res.json({ success: true, data: await svc.getPreferences(id, kind) });
    }),

    setPreferences: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      const { emailEnabled, mutedCategories } = req.body || {};
      if (emailEnabled !== undefined && typeof emailEnabled !== 'boolean') throw new ApiError(400, 'emailEnabled must be true or false.');
      if (mutedCategories !== undefined && !Array.isArray(mutedCategories)) throw new ApiError(400, 'mutedCategories must be a list.');
      res.json({ success: true, data: await svc.setPreferences(id, kind, { emailEnabled, mutedCategories }) });
    }),

    markAllRead: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      await svc.markAllRead(id, kind);
      res.json({ success: true, data: { unreadCount: 0 } });
    }),

    remove: asyncHandler(async (req, res) => {
      const { id, kind } = who(req);
      const ok = await svc.remove(id, kind, req.params.id);
      if (!ok) throw new ApiError(404, 'Notification not found.');
      res.json({ success: true, data: { unreadCount: await svc.unreadCount(id, kind) } });
    }),
  };
};
