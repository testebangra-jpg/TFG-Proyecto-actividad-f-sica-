import { api, post } from '@/services/http';

export const fetchCenters = () => api('/centros');
export const createCenter = (payload) => post('/centros', payload);
export const deactivateCenter = (idC) => post(`/centros/${idC}/baja`);
