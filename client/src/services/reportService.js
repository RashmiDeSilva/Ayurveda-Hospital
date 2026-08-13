import API from './api';

export const reportService = {
  uploadBloodReport: async (formData) => {
    const response = await API.post('/blood-reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  getBloodReports: async (patientId) => {
    const response = await API.get(`/blood-reports/patient/${patientId}`);
    return response.data;
  },
  deleteBloodReport: async (id) => {
    const response = await API.delete(`/blood-reports/${id}`);
    return response.data;
  },
  uploadScanReport: async (formData) => {
    const response = await API.post('/scan-reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  getScanReports: async (patientId) => {
    const response = await API.get(`/scan-reports/patient/${patientId}`);
    return response.data;
  },
  deleteScanReport: async (id) => {
    const response = await API.delete(`/scan-reports/${id}`);
    return response.data;
  }
};
