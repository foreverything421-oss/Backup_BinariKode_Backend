import api from '@/shared/services/api';

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getSeats: () => api.get('/admin/seats'),
  importEmails: (formData) =>
    api.post('/admin/authorized-emails/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  addAuthorizedEmail: (data) => api.post('/admin/authorized-emails', data),
  getAuthorizedEmails: (params) => api.get('/admin/authorized-emails', { params }),
  updateAuthorizedEmail: (id, data) => api.patch(`/admin/authorized-emails/${id}`, data),
  deleteAuthorizedEmail: (id) => api.delete(`/admin/authorized-emails/${id}`),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserAnalytics: (id) => api.get(`/admin/users/${id}/analytics`),
  getStudentQuestionActivity: (id, params) => api.get(`/admin/users/${id}/question-activity`, { params }),
  getRankings: (params) => api.get('/admin/rankings', { params }),

  // Department Management with HOD Provisioning
  getDepartments: (params) => api.get('/admin/departments', { params }),
  getDepartmentById: (id) => api.get(`/admin/departments/${id}`),
  createDepartment: (data) => api.post('/admin/departments', data),
  createDepartmentWithHod: (data) => api.post('/admin/departments/with-hod', data),
  importDepartmentsBatch: (departments) => api.post('/admin/departments/with-hod/batch', { departments }),
  resendHodCredentials: (id) => api.post(`/admin/departments/${id}/resend-hod-credentials`),
  updateDepartment: (id, data) => api.patch(`/admin/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/admin/departments/${id}`),

  // College-wide Assessments Oversight
  getAssessments: (params) => api.get('/admin/assessments', { params }),
  getAssessmentById: (id) => api.get(`/admin/assessments/${id}`),
  getAssessmentResults: (id) => api.get(`/admin/assessments/${id}/results`),
};

export default adminService;
