import { api } from '@/services/http';

export const fetchGroups = () => api('/grupos');
export const fetchGroupReport = (idGr) => api(`/grupos/${idGr}/informe`);
