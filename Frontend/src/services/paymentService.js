import api from './api';

export const makePayment = async (paymentData) => {
  const { data } = await api.post('/api/payments', paymentData);
  return data;
};

export const getMyPayments = async () => {
  const { data } = await api.get('/api/payments/my-payments');
  return data;
};

export const getMyPaymentById = async (id) => {
  const { data } = await api.get(`/api/payments/my-payments/${id}`);
  return data;
};

export const getAllPayments = async () => {
  const { data } = await api.get('/api/payments');
  return data;
};

export const getPaymentById = async (id) => {
  const { data } = await api.get(`/api/payments/${id}`);
  return data;
};

export const updatePaymentStatus = async (id, status) => {
  const { data } = await api.put(`/api/payments/${id}/status`, { status });
  return data;
};

export const refundPayment = async (id) => {
  const { data } = await api.put(`/api/payments/${id}/refund`);
  return data;
};
