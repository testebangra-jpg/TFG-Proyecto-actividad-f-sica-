import { api, apiBlob } from '@/services/http';
import { saveBlob } from '@/utils/download';

const exportPath = ({ formato, curso, centros, pruebas }) =>
  `/export?formato=${formato}&curso=${curso}&centros=${centros.join(',')}&pruebas=${pruebas.join(',')}`;

export const fetchExportCount = (filters) => api(`${exportPath(filters)}&contar=1`);

export async function downloadExport(filters) {
  saveBlob(await apiBlob(exportPath(filters)), `arafit-export.${filters.formato}`);
}
