import api from './api';

export const createBooking = async (bookingData) => {
  const { data } = await api.post('/api/bookings', bookingData);
  return data;
};

export const getMyBookings = async (status) => {
  const params = status ? { status } : undefined;
  const { data } = await api.get('/api/bookings/my-bookings', { params });
  return data;
};

export const cancelMyBooking = async (id) => {
  const { data } = await api.put(`/api/bookings/${id}/cancel`);
  return data;
};

export const getAllBookings = async () => {
  const { data } = await api.get('/api/bookings');
  return data;
};

export const updateBookingStatus = async (id, status) => {
  const { data } = await api.put(`/api/bookings/${id}/status`, { status });
  return data;
};
