import api from '@/shared/services/api';

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  importEmails: (formData) =>
    api.post('/admin/authorized-emails/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  addAuthorizedEmail: (data) => api.post('/admin/authorized-emails', data),
  getAuthorizedEmails: (params) => api.get('/admin/authorized-emails', { params }),
  updateAuthorizedEmail: (id, data) => api.patch(`/admin/authorized-emails/${id}`, data),
  deleteAuthorizedEmail: (id) => api.delete(`/admin/authorized-emails/${id}`),
  getUsers: (params) => api.get('/admin/users', { params }),
};

export default adminService;
