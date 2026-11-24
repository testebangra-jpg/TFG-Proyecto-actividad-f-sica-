import { useState } from 'react';
import { Button } from '@/components/ui/button/button';
import { Modal } from '@/components/ui/modal/modal';
import { SelectField } from '@/components/ui/select-field/select-field';
import './transfer-notice.scss';

// Un docente con registros solo puede darse de baja traspasándolos a otro (RF-01.3).
export function TransferNotice({ records, candidates, onTransfer, onCancel }) {
  const [target, setTarget] = useState('');
  return (
    <Modal title="Traspasar registros" onClose={onCancel}>
      <p>Este docente tiene {records} registros. Elige a quién pasan (RF-01.3):</p>
      <SelectField label="Docente destino" value={target} onChange={(event) => setTarget(event.target.value)}>
        <option value="">—</option>
        {candidates.map((teacher) => (
          <option key={teacher.IdPA} value={teacher.IdPA}>
            {teacher.Nombre} {teacher.Apellido1}
          </option>
        ))}
      </SelectField>
      <div className="transfer-notice__actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button disabled={!target} onClick={() => onTransfer(Number(target))}>
          Traspasar y dar de baja
        </Button>
      </div>
    </Modal>
  );
}
