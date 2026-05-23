import api from './api';

export const technicianService = {
  list: (params) => api.get('/tecnicos/', { params }).then((res) => res.data),
  create: (payload) => api.post('/tecnicos/', payload).then((res) => res.data),
  get: (rut) => api.get(`/tecnicos/${rut}`).then((res) => res.data),
  profile: (rut) => api.get(`/tecnicos/${rut}/perfil`).then((res) => res.data),
  update: (rut, payload) => api.put(`/tecnicos/${rut}`, payload).then((res) => res.data),
  remove: (rut) => api.delete(`/tecnicos/${rut}`).then((res) => res.data),
  rating: (rut) => api.get(`/tecnicos/${rut}/rating`).then((res) => res.data),
  topRating: () => api.get('/tecnicos/top-rating').then((res) => res.data),
  dashboard: (rut) => api.get(`/tecnicos/${rut}/dashboard`).then((res) => res.data),
  search: (params) => api.get('/tecnicos/buscar', { params }).then((res) => res.data),
};

