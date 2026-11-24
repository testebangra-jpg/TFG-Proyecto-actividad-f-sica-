import { api, post, put } from '@/services/http';

export const fetchBootstrap = () => api('/bootstrap');
export const fetchRecords = ({ idGr, idA, fecha }) => api(`/registros?grupo=${idGr}&actividad=${idA}&fecha=${fecha}`);
export const fetchConflicts = () => api('/registros/conflictos');
export const validateRecord = (idR) => post(`/registros/${idR}/validar`);
export const updateRecord = (idR, body) => put(`/registros/${idR}`, body);
export const syncRecords = (registros) => post('/registros/sync', { registros });
