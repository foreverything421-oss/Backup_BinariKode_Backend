import api from '@/shared/services/api';

export const learningService = {
  getState: () => api.get('/student/learning/state'),
  submitOnboarding: (data) => api.post('/student/learning/onboarding', data),
  updateTargetCompanies: (data) => api.patch('/student/learning/preferences/companies', data),
  generateRoadmap: () => api.post('/student/learning/roadmap/generate'),
  getDailyPlan: (regenerate = false) => api.get('/student/learning/daily-plan', { params: regenerate ? { regenerate: 'true' } : undefined }),
  getDueRevisions: () => api.get('/student/learning/revisions/due'),
  listLessons: (topicId) => api.get('/student/learning/lessons', { params: topicId ? { topicId } : undefined }),
  getLesson: (lessonId) => api.get(`/student/learning/lessons/${encodeURIComponent(lessonId)}`),
  listPracticeMcqs: (topicId, language) => api.get('/student/learning/practice-mcqs', { params: { ...(topicId ? { topicId } : {}), ...(language ? { language } : {}) } }),
  answerPracticeMcq: (id, selectedOptionIds, language) => api.post(`/student/learning/practice-mcqs/${encodeURIComponent(id)}/answer`, { selectedOptionIds }, { params: language ? { language } : undefined }),

  // Learning Assessments (Diagnostic, Foundation Completion, Topic Mastery, Promotion, Remedial)
  getActiveAssessment: () => api.get('/student/learning/assessments/active'),
  getAssessmentHistory: () => api.get('/student/learning/assessments/history'),
  startAssessment: (data) => api.post('/student/learning/assessments/start', data),
  autosaveAssessment: (attemptId, data) => api.patch(`/student/learning/assessments/${attemptId}/autosave`, data),
  runAssessmentCoding: (attemptId, itemId, data) =>
    api.post(`/student/learning/assessments/${attemptId}/items/${itemId}/run`, data),
  recordAssessmentViolation: (attemptId, data) => api.post(`/student/learning/assessments/${attemptId}/violation`, data),
  submitAssessment: (attemptId, data = {}) => api.post(`/student/learning/assessments/${attemptId}/submit`, data),
};

export default learningService;
