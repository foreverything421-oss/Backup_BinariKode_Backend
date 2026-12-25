import api from '@/shared/services/api';

export const platformService = {
  getOverview: async () => {
    const res = await api.get('/platform/analytics/overview');
    return res.data;
  },

  getTelemetry: async () => {
    const res = await api.get('/platform/analytics/telemetry');
    return res.data;
  },

  setExecutionProvider: async (provider, reason = '') => {
    const res = await api.put('/platform/execution-provider', { provider, reason });
    return res.data;
  },

  getSubmissionsBreakdown: async () => {
    const res = await api.get('/platform/analytics/submissions-breakdown');
    return res.data;
  },

  getTenantHealth: async () => {
    const res = await api.get('/platform/analytics/tenant-health');
    return res.data;
  },

  getOnlineUsers: async () => {
    const res = await api.get('/platform/analytics/online-users');
    return res.data;
  },

  getUserActivity: async (date) => {
    const res = await api.get('/platform/analytics/user-activity', {
      params: date ? { date } : {},
    });
    return res.data;
  },

  getFeatures: async () => (await api.get('/platform/features')).data,
  updateFeature: async (key, body) => (await api.put(`/platform/features/${key}`, body)).data,
  publishCurriculum: async (blueprintId) => (await api.post(`/platform/features/curricula/${blueprintId}/publish`)).data,

  listReviewItems: async (params) => (await api.get('/platform/features/review/items', { params })).data,
  getReviewItem: async (kind, id) => (await api.get(`/platform/features/review/items/${kind}/${encodeURIComponent(id)}`)).data,
  getVariantReview: async () => (await api.get('/platform/features/review/variants')).data,
  approveVariants: async (body) => (await api.post('/platform/features/review/variants/approve', body)).data,
  scanReview: async (body) => (await api.post('/platform/features/review/scan', body)).data,
  approveBatch: async (body) => (await api.post('/platform/features/review/approve-batch', body)).data,
  getReviewJob: async (id) => (await api.get(`/platform/features/review/jobs/${id}`)).data,
  downloadReviewReport: async (params) => (await api.get('/platform/features/review/report', { params, responseType: 'blob' })).data,
  approveReview: async (body) => (await api.post('/platform/features/review/approve', body)).data,

  getAuditLogs: async (params = {}) => {
    const res = await api.get('/platform/analytics/audit-logs', { params });
    return res.data;
  },

  getOrganizations: async (params = {}) => {
    const res = await api.get('/platform/colleges', { params });
    return res.data;
  },

  getOrganization: async (id) => {
    const res = await api.get(`/platform/colleges/${id}`);
    return res.data;
  },

  createOrganization: async (data) => {
    const res = await api.post('/platform/colleges', data);
    return res.data;
  },

  updateOrganization: async (id, data) => {
    const res = await api.patch(`/platform/colleges/${id}`, data);
    return res.data;
  },

  updateOrganizationPlan: async (id, plan) => {
    const res = await api.patch(`/platform/colleges/${id}/plan`, plan);
    return res.data;
  },

  getOrganizationSeats: async (id) => {
    const res = await api.get(`/platform/colleges/${id}/seats`);
    return res.data;
  },

  suspendOrganization: async (id, { suspend = true, reason = '' } = {}) => {
    const res = await api.patch(`/platform/colleges/${id}/suspend`, { suspend, reason });
    return res.data;
  },

  getOrganizationUsers: async (id, params = {}) => {
    const res = await api.get(`/platform/colleges/${id}/users`, { params });
    return res.data;
  },

  getOrganizationRankings: async (id, params = {}) => {
    const res = await api.get(`/platform/colleges/${id}/rankings`, { params });
    return res.data;
  },

  impersonateOrganization: async (id, { reason }) => {
    const res = await api.post(`/platform/colleges/${id}/impersonate`, { reason });
    return res.data;
  },

  exportOrganizationData: async (id) => {
    const res = await api.get(`/platform/colleges/${id}/export`);
    return res.data;
  },

  deleteOrganization: async (id) => {
    const res = await api.delete(`/platform/colleges/${id}`);
    return res.data;
  },

  restoreOrganization: async (id) => {
    const res = await api.post(`/platform/colleges/${id}/restore`);
    return res.data;
  },

  purgeOrganization: async (id) => {
    const res = await api.delete(`/platform/colleges/${id}/purge`);
    return res.data;
  },

  getRecycleBin: async (params = {}) => {
    const res = await api.get('/platform/colleges/recycle-bin', { params });
    return res.data;
  },
};

export default platformService;
