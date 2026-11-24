import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RQ_CONFLICTS, RQ_LOCAL_CAPTURE, RQ_PENDING_COUNT, RQ_SERVER_RECORDS } from '@/constants/react-query';
import { useOnline } from '@/hooks/use-online';
import { getMeasurement, isAbsent, markAbsent, readMeasurement, saveMeasurement, unmarkAbsent } from '@/services/offline/local-db';
import { syncPending } from '@/services/offline/sync';
import { fetchConflicts, fetchRecords, validateRecord } from '@/services/records';
import { parseDecimal } from '@/utils/format';
import { resolveSave, SAVE_ACTIONS } from '@/utils/resolve-save';

const idsKey = (students) => students.map((s) => s.idI).join(',');

async function readLocalState(students, idA, fecha) {
  const measurements = {};
  const absent = {};
  for (const student of students) {
    const row = await getMeasurement(student.idI, idA, fecha);
    if (row) measurements[student.idI] = await readMeasurement(row);
    if (await isAbsent(student.idI, idA, fecha)) absent[student.idI] = true;
  }
  return { measurements, absent };
}

// Estado de la sesión de captura: mediciones locales (IndexedDB), registros del servidor y acciones.
export function useCaptureSession({ students, idGr, idA, fecha }) {
  const queryClient = useQueryClient();
  const online = useOnline();
  const ready = !!idGr && !!idA && students.length > 0;

  const localQuery = useQuery({
    queryKey: [RQ_LOCAL_CAPTURE, idGr, idA, fecha, idsKey(students)],
    queryFn: () => readLocalState(students, Number(idA), fecha),
    enabled: ready,
    staleTime: 0,
  });

  const serverQuery = useQuery({
    queryKey: [RQ_SERVER_RECORDS, idGr, idA, fecha],
    queryFn: async () => Object.fromEntries((await fetchRecords({ idGr, idA, fecha })).map((r) => [r.idI, r])),
    enabled: ready && online,
    staleTime: 0,
  });

  const refreshLocal = () =>
    Promise.all([RQ_LOCAL_CAPTURE, RQ_PENDING_COUNT, RQ_CONFLICTS].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));

  const measurements = localQuery.data?.measurements ?? {};
  const server = serverQuery.data ?? {};

  const saveMutation = useMutation({
    mutationFn: async ({ student, text }) => {
      const value = parseDecimal(text);
      if (!Number.isFinite(value)) return { message: 'Introduce un número válido' };
      const decision = resolveSave({ local: measurements[student.idI], server: server[student.idI], value, online: navigator.onLine });
      if (decision.action === SAVE_ACTIONS.REJECT) return { message: decision.message };
      if (decision.action === SAVE_ACTIONS.SKIP) return {};
      await saveMeasurement({
        idCliente: decision.idCliente ?? crypto.randomUUID(),
        idI: student.idI,
        idA: Number(idA),
        fecha,
        lectura: value,
        idR: decision.idR,
      });
      await unmarkAbsent(student.idI, Number(idA), fecha);
      return { saved: true };
    },
    onSuccess: async (result) => {
      if (!result.saved) return;
      await refreshLocal();
      syncPending();
    },
  });

  const absentMutation = useMutation({
    mutationFn: async (student) => {
      const args = [student.idI, Number(idA), fecha];
      if (await isAbsent(...args)) await unmarkAbsent(...args);
      else await markAbsent(...args);
    },
    onSuccess: refreshLocal,
  });

  return {
    measurements,
    server,
    absent: localQuery.data?.absent ?? {},
    saveValue: (student, text) => saveMutation.mutateAsync({ student, text }).catch((error) => ({ message: error.message })),
    toggleAbsent: absentMutation.mutate,
  };
}

export function useConflicts() {
  const online = useOnline();
  return useQuery({ queryKey: [RQ_CONFLICTS], queryFn: fetchConflicts, enabled: online, staleTime: 0 });
}

export function useValidateRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: validateRecord,
    onSuccess: () => Promise.all([RQ_CONFLICTS, RQ_SERVER_RECORDS].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });
}
