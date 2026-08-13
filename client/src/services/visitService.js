import API from './api';

export const visitService = {
  createVisit: async (visitData) => {
    const response = await API.post('/visits', visitData);
    return response.data;
  },
  getPatientVisits: async (patientId) => {
    const response = await API.get(`/visits/patient/${patientId}`);
    return response.data;
  },
  getVisit: async (id) => {
    const response = await API.get(`/visits/${id}`);
    return response.data;
  }
};
