import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_FAMILY_STUDENTS } from '@/constants/react-query';
import { fetchFamilyStudents, linkFamily } from '@/services/family';

export const useFamilyStudents = (enabled) => useQuery({ queryKey: [RQ_FAMILY_STUDENTS], queryFn: fetchFamilyStudents, enabled });

export function useLinkFamily() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: linkFamily, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_FAMILY_STUDENTS] }) });
}
