import { api, post } from '@/services/http';

export const fetchTeachers = () => api('/docentes');
export const createTeacher = (payload) => post('/docentes', payload);
export const deactivateTeacher = (idPA, traspasarA) => post(`/docentes/${idPA}/baja`, { traspasarA });
