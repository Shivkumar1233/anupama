import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// ─── Strategy ─────────────────────────────────────────────────────
export const strategyApi = {
  getAll: () => api.get('/strategy').then(r => r.data),
  get: (id: string) => api.get(`/strategy/${id}`).then(r => r.data),
  create: (data: any) => api.post('/strategy', data).then(r => r.data),
  update: (id: string, data: any) => api.put(`/strategy/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/strategy/${id}`).then(r => r.data),
};

// ─── Backtest ─────────────────────────────────────────────────────
export const backtestApi = {
  getAll: () => api.get('/backtest').then(r => r.data),
  get: (id: string) => api.get(`/backtest/${id}`).then(r => r.data),
  getByStrategy: (strategyId: string) => api.get(`/backtest/strategy/${strategyId}`).then(r => r.data),
  run: (config: any) => api.post('/backtest/run', config).then(r => r.data),
};

// ─── Regime ───────────────────────────────────────────────────────
export const regimeApi = {
  detect: (params: { symbol?: string; startDate?: string; endDate?: string }) =>
    api.get('/regime/detect', { params }).then(r => r.data),
};

// ─── Pattern ──────────────────────────────────────────────────────
export const patternApi = {
  getAll: (filters?: { regime?: string; edgeState?: string }) =>
    api.get('/pattern', { params: filters }).then(r => r.data),
  get: (id: string) => api.get(`/pattern/${id}`).then(r => r.data),
  getSimilar: (id: string) => api.get(`/pattern/${id}/similar`).then(r => r.data),
};

// ─── Monitoring ───────────────────────────────────────────────────
export const monitoringApi = {
  getAlerts: () => api.get('/monitoring/alerts').then(r => r.data),
  generate: () => api.post('/monitoring/generate').then(r => r.data),
  acknowledge: (id: string) => api.patch(`/monitoring/alerts/${id}/acknowledge`).then(r => r.data),
};
