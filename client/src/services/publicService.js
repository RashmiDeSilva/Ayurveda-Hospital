import API from './api';

export const publicService = {
  getSpecialists: async (date) => {
    const response = await API.get('/public/specialists', {
      params: date ? { date } : {}
    });
    return response.data;
  },

  getSpecialistById: async (id, date) => {
    const response = await API.get(`/public/specialists/${id}`, {
      params: date ? { date } : {}
    });
    return response.data;
  },

  bookAppointment: async (data) => {
    const response = await API.post('/public/channel', data);
    return response.data;
  },

  getRegistrationIds: async () => {
    const response = await API.get('/public/registration/ids');
    return response.data;
  },

  register: async (payload) => {
    const response = await API.post('/public/register', payload);
    return response.data;
  }
};
