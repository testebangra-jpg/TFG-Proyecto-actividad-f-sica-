import { useState } from 'react';
import { Button } from '@/components/ui/button/button';
import { CheckboxGroup } from '@/components/ui/checkbox-group/checkbox-group';
import { Modal } from '@/components/ui/modal/modal';

export function AssignGroups({ teacher, groups, onSave, onCancel }) {
  const [selected, setSelected] = useState(teacher.grupos ?? []);
  const options = groups.map((g) => ({ value: g.IdGr, label: `${g.Curso} ${g.Etiqueta}` }));

  return (
    <Modal title={`Grupos de ${teacher.Nombre} ${teacher.Apellido1 ?? ''}`} onClose={onCancel}>
      <CheckboxGroup legend="Grupos asignados" options={options} selected={selected} onChange={setSelected} />
      <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-4)' }}>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button onClick={() => onSave(selected)}>Guardar</Button>
      </div>
    </Modal>
  );
}
