import { api, post } from '@/services/http';

export const fetchFamilyStudents = () => api('/familia/escolares');
export const linkFamily = (codigo) => post('/familia/vincular', { codigo });
