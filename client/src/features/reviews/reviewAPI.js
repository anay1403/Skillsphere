import axiosInstance from '../../services/axiosInstance';

export const submitReview = async (gigId, reviewData) => {
  const response = await axiosInstance.post(`/reviews/${gigId}`, reviewData);
  return response.data;
};

export const fetchReviewsForUser = async (userId) => {
  const response = await axiosInstance.get(`/reviews/user/${userId}`);
  return response.data;
};