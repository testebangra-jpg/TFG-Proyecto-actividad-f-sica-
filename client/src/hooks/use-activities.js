import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_ACTIVITIES } from '@/constants/react-query';
import { createActivity, fetchActivities, updateActivity } from '@/services/activities';

export const useActivities = () => useQuery({ queryKey: [RQ_ACTIVITIES], queryFn: fetchActivities });

export function useCreateActivity() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createActivity, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_ACTIVITIES] }) });
}

export function useUpdateActivity() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: updateActivity, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_ACTIVITIES] }) });
}
