import axiosInstance from './axiosInstance';

export const initiatePayment = async (data) => {
  const response = await axiosInstance.post('/payments', data);
  return response.data;
};

export const makePartialPayment = async (id, amount) => {
  const response = await axiosInstance.post(`/payments/${id}/partial`, { amount });
  return response.data;
};

export const requestRefund = async (id) => {
  const response = await axiosInstance.post(`/payments/${id}/refund`);
  return response.data;
};

export const getPaymentHistory = async () => {
  const response = await axiosInstance.get('/payments/history');
  return response.data;
};

export const getPaymentByBooking = async (bookingId) => {
  const response = await axiosInstance.get(`/payments/${bookingId}`);
  return response.data;
};