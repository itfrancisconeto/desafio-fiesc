import { api } from './http.js';

export const authApi = {
  login: (payload) => api.post('/login', payload),
  me: () => api.get('/me')
};

export const usersApi = {
  list: (params) => api.get('/users', { params }),
  create: (payload) => api.post('/users', payload),
  update: (id, payload) => api.put(`/users/${id}`, payload),
  remove: (id) => api.delete(`/users/${id}`)
};

export const agendaApi = {
  attendants: () => api.get('/attendants'),
  availabilities: (params) => api.get('/availabilities', { params }),
  createAvailability: (payload) => api.post('/availabilities', payload),
  updateAvailability: (id, payload) => api.put(`/availabilities/${id}`, payload),
  removeAvailability: (id) => api.delete(`/availabilities/${id}`),
  appointments: (params) => api.get('/appointments', { params }),
  slots: (params) => api.get('/appointments/available-slots', { params }),
  createAppointment: (payload) => api.post('/appointments', payload),
  cancelAppointment: (id) => api.patch(`/appointments/${id}/cancel`)
};
