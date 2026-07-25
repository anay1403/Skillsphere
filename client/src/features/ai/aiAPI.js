import axiosInstance from '../../services/axiosInstance';

export const fetchRecommendedFreelancers = async (gigId) => {
  const response = await axiosInstance.get(`/ai/recommend-freelancers/${gigId}`);
  return response.data;
};

export const fetchRecommendedGigs = async () => {
  const response = await axiosInstance.get('/ai/recommend-gigs');
  return response.data;
};

export const fetchTrendingSkills = async () => {
  const response = await axiosInstance.get('/ai/trending-skills');
  return response.data;
};