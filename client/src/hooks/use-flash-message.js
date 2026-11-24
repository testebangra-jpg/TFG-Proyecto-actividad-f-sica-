import { useCallback, useState } from 'react';

// Mensaje de resultado de la última acción (éxito o error) mostrado en un aviso.
export function useFlashMessage() {
  const [flash, setFlash] = useState(null);
  const success = useCallback((text) => setFlash({ variant: 'success', text }), []);
  const error = useCallback((err) => setFlash({ variant: 'error', text: err.message }), []);
  const clear = useCallback(() => setFlash(null), []);
  return { flash, success, error, clear };
}
