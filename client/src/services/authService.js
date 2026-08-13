import API from './api';

export const authService = {
  login: async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },
  getMe: async () => {
    const response = await API.get('/auth/me');
    return response.data;
  },
  changePassword: async (passwords) => {
    const response = await API.put('/auth/change-password', passwords);
    return response.data;
  }
};
