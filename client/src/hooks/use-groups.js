import { useQuery } from '@tanstack/react-query';
import { RQ_GROUP_REPORT, RQ_GROUPS } from '@/constants/react-query';
import { fetchGroupReport, fetchGroups } from '@/services/groups';

export const useGroups = (enabled = true) => useQuery({ queryKey: [RQ_GROUPS], queryFn: fetchGroups, enabled });

export const useGroupReport = (idGr) =>
  useQuery({ queryKey: [RQ_GROUP_REPORT, idGr], queryFn: () => fetchGroupReport(idGr), enabled: !!idGr });
