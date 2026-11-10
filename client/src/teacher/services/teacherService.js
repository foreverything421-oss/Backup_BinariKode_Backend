import api from '@/shared/services/api';

export const teacherService = {
  getStudents: (params) => api.get('/teacher/students', { params }),
  createQuestion: (data) => api.post('/teacher/questions', data),
  getMyQuestions: (params) => api.get('/teacher/questions', { params }),
  getQuestion: (id) => api.get(`/teacher/questions/${id}`),
  updateQuestion: (id, data) => api.patch(`/teacher/questions/${id}`, data),
  deleteQuestion: (id) => api.delete(`/teacher/questions/${id}`),
  getQuestionDashboard: (id) => api.get(`/teacher/questions/${id}/dashboard`),
  getQuestionSubmissions: (id, params) =>
    api.get(`/teacher/questions/${id}/submissions`, { params }),
  getSubmission: (id) => api.get(`/teacher/submissions/${id}`),
  reviewSubmission: (id, data) => api.patch(`/teacher/submissions/${id}/review`, data),
};

export default teacherService;
