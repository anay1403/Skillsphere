import axiosInstance from '../../services/axiosInstance';

export const fetchAllUsers = async () => {
  const response = await axiosInstance.get('/admin/users');
  return response.data;
};

export const toggleSuspendUser = async (id) => {
  const response = await axiosInstance.put(`/admin/users/${id}/suspend`);
  return response.data;
};

export const verifyFreelancer = async (userId) => {
  const response = await axiosInstance.put(`/admin/freelancers/${userId}/verify`);
  return response.data;
};

export const fetchAnalytics = async () => {
  const response = await axiosInstance.get('/admin/analytics');
  return response.data;
};
export const toggleVerifyFreelancer = async (userId) => {
  const response = await axiosInstance.put(`/admin/users/${userId}/verify`);
  return response.data;
};
export const getAllPayments = async () => {
  const response = await axiosInstance.get('/admin/payments');
  return response.data;
};