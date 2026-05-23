import api from './api';

export const reviewService = {
  create: (payload) => api.post('/resenas/', payload).then((res) => res.data),
  list: () => api.get('/resenas/').then((res) => res.data),
  mine: () => api.get('/resenas/mias').then((res) => res.data),
  byClient: (rut) => api.get(`/resenas/cliente/${rut}`).then((res) => res.data),
  reported: () => api.get('/resenas/reportadas').then((res) => res.data),
  byTechnician: (rut) => api.get(`/resenas/tecnico/${rut}`).then((res) => res.data),
  resolveReport: (id, payload = {}) => api.put(`/resenas/${id}/resolver-reporte`, payload).then((res) => res.data),
};