import api from './api';

export const documentService = {
  uploadTechnicianDocument: ({ tecnico_usuario_rut, tipo_documento, archivo }) => {
    const formData = new FormData();
    formData.append('tecnico_usuario_rut', tecnico_usuario_rut);
    formData.append('tipo_documento', tipo_documento);
    formData.append('archivo', archivo);

    return api.post('/documentos-tecnicos/', formData).then((res) => res.data);
  },
  list: () => api.get('/documentos-tecnicos/').then((res) => res.data),
  byTechnician: (rut) => api.get(`/documentos-tecnicos/tecnico/${rut}`).then((res) => res.data),
  pendingTechnicians: () => api.get('/documentos-tecnicos/tecnicos/pendientes-verificacion').then((res) => res.data),
  approve: (id, usuario_rut) => api.put(`/documentos-tecnicos/${id}/aprobar`, { usuario_rut }).then((res) => res.data),
  reject: (id, usuario_rut) => api.put(`/documentos-tecnicos/${id}/rechazar`, { usuario_rut }).then((res) => res.data),
};