import axiosInstance from '../../services/axiosInstance';

export const submitProposal = async (gigId, proposalData) => {
  const response = await axiosInstance.post(`/proposals/${gigId}`, proposalData);
  return response.data;
};

export const fetchProposalsForGig = async (gigId) => {
  const response = await axiosInstance.get(`/proposals/gig/${gigId}`);
  return response.data;
};

export const fetchMyProposals = async () => {
  const response = await axiosInstance.get('/proposals/my-proposals');
  return response.data;
};

export const acceptProposal = async (id) => {
  const response = await axiosInstance.put(`/proposals/${id}/accept`);
  return response.data;
};

export const rejectProposal = async (id) => {
  const response = await axiosInstance.put(`/proposals/${id}/reject`);
  return response.data;
};

export const negotiateProposal = async (id, counterOffer) => {
  const response = await axiosInstance.put(`/proposals/${id}/negotiate`, { counterOffer });
  return response.data;
};
export const acceptCounterOffer = async (id) => {
  const response = await axiosInstance.put(`/proposals/${id}/accept-counter`);
  return response.data;
};

export const rejectNegotiation = async (id) => {
  const response = await axiosInstance.put(`/proposals/${id}/reject-negotiation`);
  return response.data;
};

export const freelancerCounter = async (id, newBid) => {
  const response = await axiosInstance.put(`/proposals/${id}/counter`, { newBid });
  return response.data;
};