import axiosInstance from './axiosInstance';

// ─────────────────────────────────────────
// VENDOR PROFILE
// ─────────────────────────────────────────

export const getAllVendors = async (params = {}) => {
  const response = await axiosInstance.get('/vendors', { params });
  // Backend returns a plain array, wrap it
  const vendors = Array.isArray(response.data) ? response.data : response.data.vendors || [];
  return { vendors };
};

export const getVendorById = async (id) => {
  const response = await axiosInstance.get(`/vendors/${id}`);
  const data = response.data;
  const profile = data.vendor || data.profile || data;
  return {
    vendor: {
      ...profile,
      id: profile.user_id || profile.id, // normalize so vendor.id is always the user ID
    },
    services: data.services || [],
  };
};

export const updateVendorProfile = async (data) => {
  const response = await axiosInstance.post('/vendors/profile', data);
  return response.data;
};

// ─────────────────────────────────────────
// SERVICES
// ─────────────────────────────────────────

export const getAllServices = async (params = {}) => {
  const response = await axiosInstance.get('/services', { params });
  return response.data;
};

export const getServiceById = async (id) => {
  const response = await axiosInstance.get(`/services/${id}`);
  return response.data;
};

export const createService = async (data) => {
  const response = await axiosInstance.post('/services', data);
  return response.data;
};

export const updateService = async (id, data) => {
  const response = await axiosInstance.put(`/services/${id}`, data);
  return response.data;
};

export const deleteService = async (id) => {
  const response = await axiosInstance.delete(`/services/${id}`);
  return response.data;
};

// ─────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────

export const getVendorReviews = async (vendorId) => {
  const response = await axiosInstance.get(`/reviews/vendor/${vendorId}`);
  return { vendors: Array.isArray(response.data) ? response.data : response.data.vendors || [] };
};