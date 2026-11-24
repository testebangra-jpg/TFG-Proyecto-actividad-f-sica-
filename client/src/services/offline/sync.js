import { SYNC_INTERVAL_MS } from '@/constants/app';
import { MEASUREMENT_STATES } from '@/constants/measurements';
import { db, decrypt } from '@/services/offline/local-db';
import { syncRecords, updateRecord } from '@/services/records';

const { SYNCED, PENDING, CONFLICT, ERROR } = MEASUREMENT_STATES;

const RESULT_STATES = { creado: SYNCED, duplicado: SYNCED, conflicto: CONFLICT, rechazado: ERROR };

let running = false;
const listeners = new Set();

export const onSyncChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const notify = () => {
  for (const fn of listeners) fn();
};

// Sincroniza la cola local. Es idempotente: el servidor ignora los idCliente que ya conoce.
export async function syncPending() {
  if (running || !navigator.onLine) return { enviados: 0 };
  running = true;
  try {
    const queue = await db.mediciones.where('estado').equals(PENDING).toArray();
    if (!queue.length) return { enviados: 0 };
    const records = [];
    for (const item of queue) {
      const data = await decrypt(item.datos);
      if (item.idR) {
        try {
          await updateRecord(item.idR, { lectura: data.lectura, observacion: data.observacion });
          await db.mediciones.update(item.idCliente, { estado: SYNCED });
        } catch (e) {
          await db.mediciones.update(item.idCliente, { estado: e.status === 403 ? ERROR : PENDING });
        }
      } else {
        records.push({
          idCliente: item.idCliente,
          idI: item.idI,
          idA: item.idA,
          fechaLectura: item.fecha,
          lectura: data.lectura,
          observacion: data.observacion,
        });
      }
    }
    let sent = 0;
    if (records.length) {
      const { resultados } = await syncRecords(records);
      for (const result of resultados) {
        await db.mediciones.update(result.idCliente, { estado: RESULT_STATES[result.estado], idR: result.idR ?? null });
        if (result.estado !== 'rechazado') sent++;
      }
    }
    return { enviados: sent };
  } catch {
    return { enviados: 0 };
  } finally {
    running = false;
    notify();
  }
}

export function startAutoSync() {
  window.addEventListener('online', syncPending);
  const timer = setInterval(syncPending, SYNC_INTERVAL_MS);
  return () => {
    window.removeEventListener('online', syncPending);
    clearInterval(timer);
  };
}
