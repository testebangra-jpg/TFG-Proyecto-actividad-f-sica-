export const SAVE_ACTIONS = { SKIP: 'skip', REJECT: 'reject', SAVE: 'save' };

// Decide qué hacer al confirmar un valor: `local` es la medición en cola del dispositivo y
// `server` la ya sincronizada en el servidor para el mismo escolar, prueba y fecha.
export function resolveSave({ local, server, value, online }) {
  if (local && local.lectura === value) return { action: SAVE_ACTIONS.SKIP };
  if (!local && server) {
    if (server.lectura === value) return { action: SAVE_ACTIONS.SKIP };
    if (!server.propio) {
      return { action: SAVE_ACTIONS.REJECT, message: 'Esa medición la registró otra persona: solo puedes corregir las tuyas.' };
    }
    if (!online) return { action: SAVE_ACTIONS.REJECT, message: 'Corregir una medición ya sincronizada requiere conexión.' };
  }
  return { action: SAVE_ACTIONS.SAVE, idCliente: local?.idCliente, idR: local ? undefined : server?.idR };
}
