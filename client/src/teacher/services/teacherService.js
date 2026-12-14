import api from '@/shared/services/api';

export const teacherService = {
  getStudents: (params) => api.get('/teacher/students', { params }),
  getStudentRankings: (params) => api.get('/teacher/students/rankings', { params }),
  getStudentQuestionActivity: (id, params) => api.get(`/teacher/students/${id}/question-activity`, { params }),
  createQuestion: (data) => api.post('/teacher/questions', data),
  getMyQuestions: (params) => api.get('/teacher/questions', { params }),
  getGlobalQuestionBank: (params) => api.get('/teacher/questions/global-bank', { params }),
  getQuestionTags: () => api.get('/teacher/questions/tags'),
  getQuestion: (id) => api.get(`/teacher/questions/${id}`),
  updateQuestion: (id, data) => api.patch(`/teacher/questions/${id}`, data),
  deleteQuestion: (id) => api.delete(`/teacher/questions/${id}`),
  getQuestionDashboard: (id) => api.get(`/teacher/questions/${id}/dashboard`),
  getQuestionSubmissions: (id, params) =>
    api.get(`/teacher/questions/${id}/submissions`, { params }),
  getSubmission: (id) => api.get(`/teacher/submissions/${id}`),
  reviewSubmission: (id, data) => api.patch(`/teacher/submissions/${id}/review`, data),
  // Assessments
  getAudienceOptions: () => api.get('/teacher/assessments/audience-options'),
  createAssessment: (data) => api.post('/teacher/assessments', data),
  getMyAssessments: (params) => api.get('/teacher/assessments', { params }),
  getAssessment: (id) => api.get(`/teacher/assessments/${id}`),
  updateAssessment: (id, data) => api.put(`/teacher/assessments/${id}`, data),
  deleteAssessment: (id) => api.delete(`/teacher/assessments/${id}`),
  getAssessmentResults: (id) => api.get(`/teacher/assessments/${id}/results`),
  unterminateSession: (assessmentId, sessionId) =>
    api.post(`/teacher/assessments/${assessmentId}/sessions/${sessionId}/unterminate`),
  // Department & Faculty Management (HOD)
  getDepartmentOverview: () => api.get('/department/overview'),
  getDepartmentTeachers: () => api.get('/department/teachers'),
  getDepartmentInvitations: () => api.get('/department/teachers/invitations'),
  inviteTeacher: (email) => api.post('/department/teachers/invite', { email }),
  revokeInvitation: (id) => api.delete(`/department/teachers/invitations/${id}`),
  resendInvitation: (id) => api.post(`/department/teachers/invitations/${id}/resend`),
  importTeachersCsv: (formData) =>
    api.post('/department/teachers/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Department Students Management (HOD)
  getDepartmentStudents: (params) => api.get('/department/students', { params }),
  updateDepartmentStudent: (id, data) => api.patch(`/department/students/${id}`, data),
  inviteStudent: (data) => api.post('/department/students/invite', data),
  getDepartmentStudentInvitations: () => api.get('/department/students/invitations'),
  revokeStudentInvitation: (id) => api.delete(`/department/students/invitations/${id}`),
  resendStudentInvitation: (id) => api.post(`/department/students/invitations/${id}/resend`),
  importStudentsCsv: (formData) =>
    api.post('/department/students/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export default teacherService;
