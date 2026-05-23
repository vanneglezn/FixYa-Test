import api from './api';

export const authService = {
  login: (payload) => api.post('/usuarios/login', payload).then((res) => res.data),
  register: (payload) => api.post('/usuarios/', payload).then((res) => res.data),
  me: () => api.get('/usuarios/me').then((res) => res.data),
};

