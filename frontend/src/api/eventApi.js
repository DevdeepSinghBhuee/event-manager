import axiosInstance from './axiosInstance';

// ─────────────────────────────────────────
// EVENTS
// ─────────────────────────────────────────

export const getMyEvents = async () => {
  const response = await axiosInstance.get('/events');
  return response.data;
};

export const getEventById = async (id) => {
  const response = await axiosInstance.get(`/events/${id}`);
  return response.data;
};

export const createEvent = async (data) => {
  const response = await axiosInstance.post('/events', data);
  return response.data;
};

export const updateEvent = async (id, data) => {
  const response = await axiosInstance.put(`/events/${id}`, data);
  return response.data;
};

export const deleteEvent = async (id) => {
  const response = await axiosInstance.delete(`/events/${id}`);
  return response.data;
};

// ─────────────────────────────────────────
// INVITATIONS
// ─────────────────────────────────────────

export const inviteVendor = async (eventId, vendorId) => {
  const response = await axiosInstance.post(`/events/${eventId}/invite`, { vendor_id: vendorId });
  return response.data;
};

export const getEventInvitations = async (eventId) => {
  const response = await axiosInstance.get(`/events/${eventId}/invitations`);
  return response.data;
};

export const getMyInvitations = async () => {
  const response = await axiosInstance.get('/vendors/invitations');
  return response.data;
};

export const respondToInvitation = async (invitationId, status) => {
  const response = await axiosInstance.put(`/vendors/invitations/${invitationId}`, { status });
  return response.data;
};