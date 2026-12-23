import api from './api';

export const loginUser = async (credentials) => {
  const { data } = await api.post('/api/auth/login', credentials);
  return data;
};

export const registerUser = async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
};

export const getAuthProfile = async () => {
  const { data } = await api.get('/api/auth/profile');
  return data;
};

export const verifyRoleAccess = async (role) => {
  const endpoint =
    role === 'admin' ? '/api/auth/admin-test' : '/api/auth/customer-test';
  const { data } = await api.get(endpoint);
  return data;
};

export const checkApiHealth = async () => {
  const { data } = await api.get('/');
  return data;
};
