import { useMutation } from '@tanstack/react-query';
import { importCsv } from '@/services/import';

export const useImportCsv = () => useMutation({ mutationFn: importCsv });
