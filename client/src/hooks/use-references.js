import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_AUDIT, RQ_GROUP_REPORT, RQ_REFERENCES, RQ_STUDENT_REPORT } from '@/constants/react-query';
import { activateReference, fetchAuditLog, fetchReferences } from '@/services/references';

export const useReferences = () => useQuery({ queryKey: [RQ_REFERENCES], queryFn: fetchReferences });

export const useAuditLog = () => useQuery({ queryKey: [RQ_AUDIT], queryFn: () => fetchAuditLog() });

// Activar una referencia recalcula resultados: los informes y la auditoría quedan obsoletos.
export function useActivateReference() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateReference,
    onSuccess: () => {
      for (const key of [RQ_REFERENCES, RQ_AUDIT, RQ_STUDENT_REPORT, RQ_GROUP_REPORT]) queryClient.invalidateQueries({ queryKey: [key] });
    },
  });
}
