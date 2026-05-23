import api from './api';

export const requestService = {
  list: () => api.get('/solicitudes/').then((res) => res.data),
  create: (payload) => api.post('/solicitudes/', payload).then((res) => res.data),
  get: (id) => api.get(`/solicitudes/${id}`).then((res) => res.data),
  byClient: (rut) => api.get(`/solicitudes/cliente/${rut}`).then((res) => res.data),
  byTechnician: (rut) => api.get(`/solicitudes/tecnico/${rut}`).then((res) => res.data),
  assign: (id, rut) => api.put(`/solicitudes/${id}/asignar-tecnico/${rut}`).then((res) => res.data),
  start: (id) => api.put(`/solicitudes/${id}/iniciar`).then((res) => res.data),
  finish: (id, payload) => api.put(`/solicitudes/${id}/finalizar`, payload).then((res) => res.data),
  cancel: (id) => api.put(`/solicitudes/${id}/cancelar`).then((res) => res.data),
};

