import { useMutation, useQuery } from '@tanstack/react-query';
import { RQ_EXPORT_COUNT } from '@/constants/react-query';
import { downloadExport, fetchExportCount } from '@/services/export';

export const useExportCount = (filters) => useQuery({ queryKey: [RQ_EXPORT_COUNT, filters], queryFn: () => fetchExportCount(filters) });

export const useDownloadExport = () => useMutation({ mutationFn: downloadExport });
