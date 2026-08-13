import API from './api';

export const patientService = {
  registerPatient: async (patientData) => {
    const response = await API.post('/patients', patientData);
    return response.data;
  },
  getPatients: async (params) => {
    const response = await API.get('/patients', { params });
    return response.data;
  },
  searchPatients: async (query) => {
    const response = await API.get('/patients/search', { params: { query } });
    return response.data;
  },
  getPatient: async (id) => {
    const response = await API.get(`/patients/${id}`);
    return response.data;
  },
  getFullProfile: async (id) => {
    const response = await API.get(`/patients/${id}/full`);
    return response.data;
  },
  updatePatient: async (id, data) => {
    const response = await API.put(`/patients/${id}`, data);
    return response.data;
  },
  updatePatientMedical: async (id, data) => {
    const response = await API.patch(`/patients/${id}/medical`, data);
    return response.data;
  },
  addMedicalCondition: async (id, conditionData) => {
    const response = await API.post(`/patients/${id}/medical-history`, conditionData);
    return response.data;
  },
  // Patient self-service: get own profile
  getMyProfile: async () => {
    const response = await API.get('/patients/me');
    return response.data;
  },
  // Patient self-service: update own profile
  updateMyProfile: async (data) => {
    const response = await API.patch('/patients/me', data);
    return response.data;
  }
};
