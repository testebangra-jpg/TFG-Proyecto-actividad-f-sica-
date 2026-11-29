import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_PROJECTS } from '@/constants/react-query';
import {
  assignProjectCenters,
  assignProjectResearchers,
  createProject,
  deactivateProject,
  fetchProject,
  fetchProjects,
  updateProject,
} from '@/services/projects';

export const useProjects = () => useQuery({ queryKey: [RQ_PROJECTS], queryFn: fetchProjects });

export const useProject = (id) => useQuery({ queryKey: [RQ_PROJECTS, id], queryFn: () => fetchProject(id), enabled: !!id });

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createProject, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_PROJECTS] }) });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }) => updateProject(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_PROJECTS] }),
  });
}

export function useDeactivateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_PROJECTS] }),
  });
}

export function useAssignProjectCenters() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, centros }) => assignProjectCenters(id, centros),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_PROJECTS] }),
  });
}

export function useAssignProjectResearchers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, investigadores }) => assignProjectResearchers(id, investigadores),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_PROJECTS] }),
  });
}
