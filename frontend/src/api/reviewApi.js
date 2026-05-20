import axiosInstance from './axiosInstance';

export const submitReview = async (data) => {
  const response = await axiosInstance.post('/reviews', data);
  return response.data;
};

export const getMyReviews = async () => {
  const response = await axiosInstance.get('/reviews/my');
  return response.data;
};

export const getVendorReviews = async (vendorId) => {
  const response = await axiosInstance.get(`/reviews/vendor/${vendorId}`);
  return response.data;
};

export const deleteReview = async (id) => {
  const response = await axiosInstance.delete(`/reviews/${id}`);
  return response.data;
};