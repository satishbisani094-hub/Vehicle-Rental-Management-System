import api from './api';

export const getMyProfile = async () => {
  const { data } = await api.get('/api/users/profile');
  return data;
};

export const updateMyProfile = async (profileData) => {
  const { data } = await api.put('/api/users/profile', profileData);
  return data;
};

export const getAllUsers = async () => {
  const { data } = await api.get('/api/users');
  return data;
};

export const getUserById = async (id) => {
  const { data } = await api.get(`/api/users/${id}`);
  return data;
};

export const updateUser = async (id, userData) => {
  const { data } = await api.put(`/api/users/${id}`, userData);
  return data;
};

export const deleteUser = async (id) => {
  const { data } = await api.delete(`/api/users/${id}`);
  return data;
};
