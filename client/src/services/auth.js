import { api, post } from '@/services/http';

export const fetchDemoUsers = () => api('/auth/demo-usuarios');
export const login = (correo) => post('/auth/login', { correo });
export const fetchMe = () => api('/me');
