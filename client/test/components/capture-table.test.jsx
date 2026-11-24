import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CaptureTable } from '@/components/capture/capture-table/capture-table';

const students = [
  { idI: 1, nombre: 'Ana Pérez' },
  { idI: 2, nombre: 'Luis Gil' },
];
const activity = { Unidad: 'cm', ValorMin: 0, ValorMax: 100, AlertaMin: 10, AlertaMax: 90 };
const session = {
  measurements: { 1: { lectura: 50, estado: 'pendiente' } },
  server: {},
  absent: { 2: true },
};

function setup(props = {}) {
  const handlers = { onDraftChange: vi.fn(), onCommit: vi.fn(), onToggleAbsent: vi.fn() };
  render(<CaptureTable students={students} activity={activity} session={session} drafts={{}} {...handlers} {...props} />);
  return handlers;
}

describe('CaptureTable', () => {
  it('muestra el valor guardado y el estado de cada escolar', () => {
    setup();
    expect(screen.getByLabelText('Valor de Ana Pérez')).toHaveValue('50');
    expect(screen.getByText('Medido · pendiente de sincronizar')).toBeInTheDocument();
    expect(screen.getByText('No medido (ausente)')).toBeInTheDocument();
    expect(screen.getByLabelText('Luis Gil ausente')).toBeChecked();
  });

  it('avisa de valores fuera de rango mientras se teclea', () => {
    setup({ drafts: { 2: '150' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Fuera de rango');
  });

  it('confirma el valor al salir del campo', async () => {
    const { onCommit } = setup();
    await userEvent.click(screen.getByLabelText('Valor de Luis Gil'));
    await userEvent.tab();
    expect(onCommit).toHaveBeenCalledWith(students[1]);
  });
});
