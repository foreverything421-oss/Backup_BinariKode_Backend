import api from '@/shared/services/api';

export const studentService = {
  getQuestions: (params) => api.get('/questions', { params }),
  getQuestion: (id) => api.get(`/questions/${id}`),
  runCode: (id, data) => api.post(`/questions/${id}/run`, data),
  submitCode: (id, data) => api.post(`/questions/${id}/submissions`, data),
  getMySubmissions: (params) => api.get('/submissions/mine', { params }),
  getMySubmissionsForQuestion: (id) => api.get(`/questions/${id}/submissions/mine`),
};

export default studentService;
