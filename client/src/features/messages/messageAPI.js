import axiosInstance from '../../services/axiosInstance';

export const fetchConversation = async (userId) => {
  const response = await axiosInstance.get(`/messages/${userId}`);
  return response.data;
};

export const fetchMyConversations = async () => {
  const response = await axiosInstance.get('/messages');
  return response.data;
};
export const uploadChatFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axiosInstance.post('/messages/upload', formData);
  return response.data;
};