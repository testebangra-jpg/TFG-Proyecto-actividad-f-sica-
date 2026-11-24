import { post } from '@/services/http';

export const importCsv = (csv) => post('/export/import/csv', { csv });
