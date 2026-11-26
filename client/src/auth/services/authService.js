import api from '@/shared/services/api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  registerTeacher: (data) => api.post('/auth/register-teacher', data),
  verifyOtp: (data) => api.post('/auth/verify-otp', data),
  resendOtp: (email) => api.post('/auth/resend-otp', { email }),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: (email) => api.post('/auth/resend-verification', { email }),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.patch('/auth/profile', data),
  completeStudentProfile: (data) => api.post('/auth/complete-student-profile', data),
  setFirstTimePassword: (data) => api.post('/auth/first-time-password', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  verifyForgotPasswordOtp: (data) => api.post('/auth/forgot-password/verify', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export default authService;
