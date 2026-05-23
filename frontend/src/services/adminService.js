import api from './api';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((res) => res.data),
  stats: () => api.get('/admin/estadisticas').then((res) => res.data),
  usersManagement: () => api.get('/admin/usuarios-gestion').then((res) => res.data),
  updateUser: (rut, payload) => api.put(`/admin/usuarios/${rut}`, payload).then((res) => res.data),
  setUserStatus: (rut, payload) => api.put(`/admin/usuarios/${rut}/estado`, payload).then((res) => res.data),
  notifyUser: (rut, payload) => api.post(`/admin/usuarios/${rut}/notificar`, payload).then((res) => res.data),
  verifyTechnician: (rut, payload = {}) => api.put(`/admin/tecnicos/${rut}/verificar`, payload).then((res) => res.data),
};