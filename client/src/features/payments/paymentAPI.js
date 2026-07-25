import axiosInstance from '../../services/axiosInstance';

export const createOrder = async (gigId, amount) => {
  const response = await axiosInstance.post(`/payments/create-order/${gigId}`, { amount });
  return response.data;
};

export const verifyPayment = async (verificationData) => {
  const response = await axiosInstance.post('/payments/verify', verificationData);
  return response.data;
};

export const fetchMyPayments = async () => {
  const response = await axiosInstance.get('/payments/my-payments');
  return response.data;
};