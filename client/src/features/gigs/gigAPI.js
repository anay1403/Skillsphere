import axiosInstance from '../../services/axiosInstance';

export const createGig = async (gigData) => {
  const response = await axiosInstance.post('/gigs', gigData);
  return response.data;
};

export const fetchGigs = async (filters = {}) => {
  const response = await axiosInstance.get('/gigs', { params: filters });
  return response.data;
};

export const fetchGigById = async (id) => {
  const response = await axiosInstance.get(`/gigs/${id}`);
  return response.data;
};

export const fetchMyGigs = async () => {
  const response = await axiosInstance.get('/gigs/my-gigs');
  return response.data;
};

export const updateGig = async (id, gigData) => {
  const response = await axiosInstance.put(`/gigs/${id}`, gigData);
  return response.data;
};

export const deleteGig = async (id) => {
  const response = await axiosInstance.delete(`/gigs/${id}`);
  return response.data;
};

export const completeGig = async (id) => {
  const response = await axiosInstance.put(`/gigs/${id}/complete`);
  return response.data;
};
export const addTask = async (gigId, title, deadline) => {
  const response = await axiosInstance.post(`/gigs/${gigId}/tasks`, { title, deadline });
  return response.data;
};

export const markTaskDone = async (gigId, taskId) => {
  const response = await axiosInstance.put(`/gigs/${gigId}/tasks/${taskId}/done`);
  return response.data;
};

export const verifyTask = async (gigId, taskId) => {
  const response = await axiosInstance.put(`/gigs/${gigId}/tasks/${taskId}/verify`);
  return response.data;
};

export const deleteTask = async (gigId, taskId) => {
  const response = await axiosInstance.delete(`/gigs/${gigId}/tasks/${taskId}`);
  return response.data;
};
export const addAttachment = async (gigId, file) => {
  const formData = new FormData();
  formData.append('document', file);
  const response = await axiosInstance.post(`/gigs/${gigId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const inviteFreelancer = async (gigId, freelancerId) => {
  const response = await axiosInstance.post(`/gigs/${gigId}/invite`, { freelancerId });
  return response.data;
};

export const fetchMyInvitations = async () => {
  const response = await axiosInstance.get('/gigs/my-invitations');
  return response.data;
};
export const uploadTaskFile = async (gigId, taskId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axiosInstance.post(`/gigs/${gigId}/tasks/${taskId}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};