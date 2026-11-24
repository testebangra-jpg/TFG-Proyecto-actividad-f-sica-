import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_CENTERS } from '@/constants/react-query';
import { createCenter, deactivateCenter, fetchCenters } from '@/services/centers';

export const useCenters = () => useQuery({ queryKey: [RQ_CENTERS], queryFn: fetchCenters });

export function useCreateCenter() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createCenter, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_CENTERS] }) });
}

export function useDeactivateCenter() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: deactivateCenter, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_CENTERS] }) });
}
