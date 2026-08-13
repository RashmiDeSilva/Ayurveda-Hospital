import API from './api';

export const prescriptionService = {
  createPrescription: async (data) => {
    const response = await API.post('/prescriptions', data);
    return response.data;
  },
  getPatientPrescriptions: async (patientId) => {
    const response = await API.get(`/prescriptions/patient/${patientId}`);
    return response.data;
  },
  getPrescription: async (id) => {
    const response = await API.get(`/prescriptions/${id}`);
    return response.data;
  }
};
