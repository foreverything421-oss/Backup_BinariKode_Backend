import api from './api';

// Super admins have a platform-level inbox; everyone else uses the college inbox.
export const notificationBase = (role) => (role === 'super_admin' ? '/platform/notifications' : '/notifications');

export const notificationApi = {
  list: (role, params) => api.get(notificationBase(role), { params }).then((r) => r.data.data),
  unreadCount: (role) => api.get(`${notificationBase(role)}/unread-count`).then((r) => r.data.data.unreadCount),
  getPreferences: (role) => api.get(`${notificationBase(role)}/preferences`).then((r) => r.data.data),
  setPreferences: (role, body) => api.put(`${notificationBase(role)}/preferences`, body).then((r) => r.data.data),
  markRead: (role, id) => api.patch(`${notificationBase(role)}/${id}/read`).then((r) => r.data.data),
  markAllRead: (role) => api.post(`${notificationBase(role)}/read-all`).then((r) => r.data.data),
  remove: (role, id) => api.delete(`${notificationBase(role)}/${id}`).then((r) => r.data.data),
};

export default notificationApi;
