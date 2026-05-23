import api from './api';

export const notificationService = {
  mine: () => api.get('/notificaciones/mias').then((res) => res.data),
  markRead: (id) => api.put(`/notificaciones/${id}/leer`).then((res) => res.data),
};

