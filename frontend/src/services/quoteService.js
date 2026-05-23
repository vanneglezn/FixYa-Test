import api from './api';

export const quoteService = {
  list: () => api.get('/cotizaciones/').then((res) => res.data),
  create: (payload) => api.post('/cotizaciones/', payload).then((res) => res.data),
  get: (id) => api.get(`/cotizaciones/${id}`).then((res) => res.data),
  accept: (id) => api.put(`/cotizaciones/${id}/aceptar`).then((res) => res.data),
  update: (id, payload) => api.put(`/cotizaciones/${id}`, payload).then((res) => res.data),
};
