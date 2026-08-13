import API from './api';

export const appointmentService = {
  createAppointment: async (data) => {
    const response = await API.post('/appointments', data);
    return response.data;
  },
  getAppointments: async (params) => {
    const response = await API.get('/appointments', { params });
    return response.data;
  },
  updateAppointment: async (id, data) => {
    const response = await API.put(`/appointments/${id}`, data);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await API.patch(`/appointments/${id}/status`, { status });
    return response.data;
  }
};
