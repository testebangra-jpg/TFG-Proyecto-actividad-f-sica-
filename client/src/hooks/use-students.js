import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_STUDENT_REPORT, RQ_STUDENTS } from '@/constants/react-query';
import {
  createFamilyCode,
  createStudent,
  deactivateStudent,
  fetchStudentReport,
  fetchStudents,
  openStudentReportPdf,
} from '@/services/students';

export const useStudents = (idGr) => useQuery({ queryKey: [RQ_STUDENTS, idGr], queryFn: () => fetchStudents(idGr), enabled: !!idGr });

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createStudent, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_STUDENTS] }) });
}

export function useDeactivateStudent() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: deactivateStudent, onSuccess: () => queryClient.invalidateQueries({ queryKey: [RQ_STUDENTS] }) });
}

export const useCreateFamilyCode = () => useMutation({ mutationFn: createFamilyCode });

export const useStudentReport = (idI, fecha) =>
  useQuery({ queryKey: [RQ_STUDENT_REPORT, idI, fecha], queryFn: () => fetchStudentReport(idI, fecha), enabled: !!idI });

export const useStudentReportPdf = () => useMutation({ mutationFn: ({ idI, fecha }) => openStudentReportPdf(idI, fecha) });
