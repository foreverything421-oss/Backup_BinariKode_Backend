import api from '@/shared/services/api';

export const studentService = {
  getSavedQuestions: (params) => api.get('/student/solve-later', { params }),
  getSavedQuestionStatus: (ids) => api.get('/student/solve-later/status', { params: { questionIds: ids.join(',') } }),
  saveQuestion: (id) => api.put(`/student/solve-later/${id}`),
  removeSavedQuestion: (id) => api.delete(`/student/solve-later/${id}`),
  getDashboardMetrics: () => api.get('/student/dashboard/metrics'),
  getDashboardInsights: () => api.get('/student/dashboard/insights'),
  getQuestions: (params) => api.get('/questions', { params }),
  getCompanies: () => api.get('/questions/companies'),
  getQuestion: (id) => api.get(`/questions/${id}`),
  runCode: (id, data) => api.post(`/questions/${id}/run`, data),
  submitCode: (id, data) => api.post(`/questions/${id}/submissions`, data),
  getMySubmissions: (params) => api.get('/submissions/mine', { params }),
  getMySubmissionsForQuestion: (id) => api.get(`/questions/${id}/submissions/mine`),
  // Assessments
  getAssessments: (params) => api.get('/student/assessments', { params }),
  registerAssessment: (id) => api.post(`/student/assessments/${id}/register`),
  startAssessment: (id, roundNumber) => api.post(`/student/assessments/${id}/start`, roundNumber ? { roundNumber: Number(roundNumber) } : {}),
  autosaveDraft: (id, data) => api.put(`/student/assessments/${id}/autosave`, data),
  runAssessmentQuestion: (id, questionId, data) =>
    api.post(`/student/assessments/${id}/questions/${questionId}/run`, data),
  submitAssessmentQuestion: (id, questionId, data) =>
    api.post(`/student/assessments/${id}/questions/${questionId}/submit`, data),
  recordViolation: (id, data) => api.post(`/student/assessments/${id}/violation`, data),
  submitAssessment: (id, data) => api.post(`/student/assessments/${id}/submit`, data),
  getAssessmentSession: (id) => api.get(`/student/assessments/${id}/session`),
  getAssessmentLeaderboard: (id) => api.get(`/student/assessments/${id}/leaderboard`),
};

export default studentService;
