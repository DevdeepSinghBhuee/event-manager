import axiosInstance from './axiosInstance';

export const getPlatformStats = async () => {
  const response = await axiosInstance.get('/admin/stats');
  return response.data;
};

export const getAllUsers = async (role = '') => {
  const params = role ? { role } : {};
  const response = await axiosInstance.get('/admin/users', { params });
  return response.data;
};

export const updateUserRole = async (id, role) => {
  const response = await axiosInstance.put(`/admin/users/${id}/role`, { role });
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await axiosInstance.delete(`/admin/users/${id}`);
  return response.data;
};

export const getAllBookings = async (status = '') => {
  const params = status ? { status } : {};
  const response = await axiosInstance.get('/admin/bookings', { params });
  return response.data;
};