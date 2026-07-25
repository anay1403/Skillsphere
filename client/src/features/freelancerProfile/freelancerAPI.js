import axiosInstance from '../../services/axiosInstance';

export const fetchMyProfile = async () => {
  const response = await axiosInstance.get('/freelancers/me');
  return response.data;
};

export const fetchFreelancerProfile = async (userId) => {
  const response = await axiosInstance.get(`/freelancers/${userId}`);
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await axiosInstance.put('/freelancers/me', data);
  return response.data;
};

export const addExperience = async (data) => {
  const response = await axiosInstance.post('/freelancers/me/experience', data);
  return response.data;
};

export const deleteExperience = async (expId) => {
  const response = await axiosInstance.delete(`/freelancers/me/experience/${expId}`);
  return response.data;
};

export const addPortfolioItem = async (formData) => {
  const response = await axiosInstance.post('/freelancers/me/portfolio', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deletePortfolioItem = async (itemId) => {
  const response = await axiosInstance.delete(`/freelancers/me/portfolio/${itemId}`);
  return response.data;
};

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  const response = await axiosInstance.put('/freelancers/me/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};
export const addCertification = async (data) => {
  const response = await axiosInstance.post('/freelancers/me/certifications', data);
  return response.data;
};

export const deleteCertification = async (certId) => {
  const response = await axiosInstance.delete(`/freelancers/me/certifications/${certId}`);
  return response.data;
};
export const requestVerification = async (formData) => {
  const response = await axiosInstance.post('/freelancers/me/verification-request', formData);
  return response.data;
};