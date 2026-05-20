import axiosInstance from './axiosInstance';

// ─────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────

export const createBooking = async (data) => {
  const response = await axiosInstance.post('/bookings', data);
  return response.data;
};

export const getMyBookings = async () => {
  const response = await axiosInstance.get('/bookings');
  return response.data;
};

export const getVendorBookings = async () => {
  const response = await axiosInstance.get('/bookings/vendor');
  return response.data;
};

export const getBookingById = async (id) => {
  const response = await axiosInstance.get(`/bookings/${id}`);
  return response.data;
};

export const updateBookingStatus = async (id, status) => {
  const response = await axiosInstance.put(`/bookings/${id}/status`, { status });
  return response.data;
};

export const cancelBooking = async (id) => {
  const response = await axiosInstance.put(`/bookings/${id}/cancel`);
  return response.data;
};