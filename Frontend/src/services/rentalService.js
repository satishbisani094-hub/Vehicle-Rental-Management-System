import api from './api';

export const getMyRentals = async () => {
  const { data } = await api.get('/api/rentals/my-rentals');
  return data;
};

export const startRental = async (bookingId) => {
  const { data } = await api.post(`/api/rentals/start/${bookingId}`);
  return data;
};

export const getAllRentals = async () => {
  const { data } = await api.get('/api/rentals');
  return data;
};

export const getRentalById = async (id) => {
  const { data } = await api.get(`/api/rentals/${id}`);
  return data;
};

export const completeRental = async (id, payload = {}) => {
  const { data } = await api.put(`/api/rentals/${id}/complete`, payload);
  return data;
};
