import { useState } from 'react';
import { useGroups } from '@/hooks/use-groups';

// Grupo elegido por la persona usuaria; por defecto, el primero de la lista.
export function useGroupSelection(enabled = true) {
  const groupsQuery = useGroups(enabled);
  const [selected, setSelected] = useState('');
  const groups = groupsQuery.data ?? [];
  const idGr = selected || String(groups[0]?.IdGr ?? '');
  return { groupsQuery, groups, idGr, setIdGr: setSelected };
}
