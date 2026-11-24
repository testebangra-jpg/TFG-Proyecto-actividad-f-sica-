import { api, post, put } from '@/services/http';

export const fetchActivities = () => api('/actividades');
export const createActivity = (payload) => post('/actividades', payload);
export const updateActivity = ({ id, ...payload }) => put(`/actividades/${id}`, payload);
