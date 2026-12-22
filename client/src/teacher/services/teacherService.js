import api from '@/shared/services/api';

export const teacherService = {
  getStudents: (params) => api.get('/teacher/students', { params }),
  getStudentRankings: (params) => api.get('/teacher/students/rankings', { params }),
  getStudentQuestionActivity: (id, params) => api.get(`/teacher/students/${id}/question-activity`, { params }),
  createQuestion: (data) => api.post('/teacher/questions', data),
  getMyQuestions: (params) => api.get('/teacher/questions', { params }),
  getGlobalQuestionBank: (params) => api.get('/teacher/questions/global-bank', { params }),
  getGlobalQuestionDetail: (masterQuestionId) => api.get(`/teacher/questions/global-bank/${masterQuestionId}`),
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
  startAssessmentNow: (id) => api.post(`/teacher/assessments/${id}/start-now`),
  advanceRound: (id, roundNumber, data) => api.post(`/teacher/assessments/${id}/rounds/${roundNumber}/advance`, data),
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

  // Micro Hub (Small Organisation) Management — mirrors HOD department interface
  getMicroHubDashboard: () => api.get('/micro-hub/dashboard'),
  getMicroHubOverview: () => api.get('/micro-hub'),
  getMicroHubTeachers: () => api.get('/micro-hub/teachers'),
  getMicroHubInvitations: (role) =>
    api.get('/micro-hub/invitations', { params: { role, status: 'invited' } }),
  inviteMicroHubMember: (email, role) =>
    api.post('/micro-hub/invitations', { email, role, requireOtp: true }),
  revokeMicroHubInvitation: (id) => api.delete(`/micro-hub/invitations/${id}`),
  resendMicroHubInvitation: (id) => api.post(`/micro-hub/invitations/${id}/resend`),
  importMicroHubTeachersCsv: (formData) =>
    api.post('/micro-hub/teachers/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  importMicroHubStudentsCsv: (formData) =>
    api.post('/micro-hub/students/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateMicroHubStudent: (id, data) => api.patch(`/micro-hub/students/${id}`, data),
};

export default teacherService;
