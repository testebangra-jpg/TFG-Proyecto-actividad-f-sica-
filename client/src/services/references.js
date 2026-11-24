import { api, post } from '@/services/http';

export const fetchReferences = () => api('/referencias');
export const activateReference = (idRef) => post(`/referencias/${idRef}/activar`);
export const fetchAuditLog = (limit = 100) => api(`/auditoria?limite=${limit}`);
