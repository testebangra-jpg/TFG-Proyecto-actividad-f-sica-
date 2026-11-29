import { api, post, put } from '@/services/http';

export const fetchProjects = () => api('/proyectos');
export const fetchProject = (id) => api(`/proyectos/${id}`);
export const createProject = (payload) => post('/proyectos', payload);
export const updateProject = (id, payload) => put(`/proyectos/${id}`, payload);
export const deactivateProject = (id) => post(`/proyectos/${id}/baja`);
export const assignProjectCenters = (id, centros) => post(`/proyectos/${id}/centros`, { centros });
export const assignProjectResearchers = (id, investigadores) => post(`/proyectos/${id}/investigadores`, { investigadores });
