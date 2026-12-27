import api from '../../../api/client.js';

export const aiApi = {
  getStatus: () => api.get('/api/ai/status'),
  listSessions: () => api.get('/api/ai/sessions'),
  getSession: (id) => api.get(`/api/ai/sessions/${id}`),
  createSession: (payload) => api.post('/api/ai/sessions', payload),
  deleteSession: (id) => api.delete(`/api/ai/sessions/${id}`),
  sendMessage: (payload) => api.post('/api/ai/chat', payload)
};

export default aiApi;
