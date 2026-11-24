import { api, apiBlob, post } from '@/services/http';
import { saveBlob } from '@/utils/download';

const dateQuery = (fecha) => (fecha ? `?fecha=${fecha}` : '');

export const fetchStudents = (idGr) => api(`/escolares?grupo=${idGr}`);
export const createStudent = (payload) => post('/escolares', payload);
export const deactivateStudent = (idI) => post(`/escolares/${idI}/baja`);
export const createFamilyCode = (idI) => post(`/escolares/${idI}/codigo-familia`);
export const fetchStudentReport = (idI, fecha) => api(`/escolares/${idI}/informe${dateQuery(fecha)}`);

export async function openStudentReportPdf(idI, fecha) {
  saveBlob(await apiBlob(`/escolares/${idI}/informe.pdf${dateQuery(fecha)}`));
}
