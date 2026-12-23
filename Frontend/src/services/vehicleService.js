import api from './api';

export const getAllVehicles = async () => {
  const { data } = await api.get('/api/vehicles');
  return data;
};

export const getVehicleById = async (id) => {
  const { data } = await api.get(`/api/vehicles/${id}`);
  return data;
};

export const addVehicle = async (vehicleData) => {
  const { data } = await api.post('/api/vehicles', vehicleData);
  return data;
};

export const updateVehicle = async (id, vehicleData) => {
  const { data } = await api.put(`/api/vehicles/${id}`, vehicleData);
  return data;
};

export const deleteVehicle = async (id) => {
  const { data } = await api.delete(`/api/vehicles/${id}`);
  return data;
};
