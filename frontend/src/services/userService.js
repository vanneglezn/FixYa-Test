import api from './api';

export const userService = {
  list: () => api.get('/usuarios/').then((res) => res.data),
  get: (rut) => api.get(`/usuarios/${rut}`).then((res) => res.data),
  update: (rut, payload) => api.put(`/usuarios/${rut}`, payload).then((res) => res.data),
  remove: (rut) => api.delete(`/usuarios/${rut}`).then((res) => res.data),
  dashboard: (rut) => api.get(`/usuarios/${rut}/dashboard`).then((res) => res.data),
};

