import api from './api';

export const catalogService = {
  services: () => api.get('/servicios/').then((res) => res.data),
  communes: () => api.get('/comunas/').then((res) => res.data),
  regions: () => api.get('/regiones/').then((res) => res.data),
};

