import { useQuery } from '@tanstack/react-query';
import { RQ_BOOTSTRAP } from '@/constants/react-query';
import { readCache, saveCache } from '@/services/offline/local-db';
import { fetchBootstrap } from '@/services/records';

async function loadBootstrap() {
  try {
    const data = await fetchBootstrap();
    await saveCache('bootstrap', data);
    return { data, message: `Datos descargados (${data.escolares.length} escolares) a las ${new Date().toLocaleTimeString()}` };
  } catch {
    const cached = await readCache('bootstrap');
    if (cached) return { data: cached, message: 'Sin conexión: usando los datos descargados antes.' };
    return { data: null, message: 'Sin conexión y sin datos descargados. Conéctate y descarga antes de salir a pista.' };
  }
}

// Descarga los datos de trabajo (grupos, escolares, pruebas); sin red recurre a la copia cifrada local.
export const useBootstrap = () => useQuery({ queryKey: [RQ_BOOTSTRAP], queryFn: loadBootstrap, staleTime: 0 });
