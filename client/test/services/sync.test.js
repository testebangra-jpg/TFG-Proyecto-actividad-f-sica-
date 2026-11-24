import { beforeEach, describe, expect, it, vi } from 'vitest';

const rows = new Map();
const updates = [];

vi.mock('@/services/offline/local-db', () => ({
  decrypt: async (text) => JSON.parse(text),
  db: {
    mediciones: {
      where: () => ({ equals: (state) => ({ toArray: async () => [...rows.values()].filter((r) => r.estado === state) }) }),
      update: async (id, changes) => {
        updates.push([id, changes]);
        Object.assign(rows.get(id), changes);
      },
    },
  },
}));

const records = vi.hoisted(() => ({ syncRecords: vi.fn(), updateRecord: vi.fn() }));
vi.mock('@/services/records', () => records);

const { onSyncChange, syncPending } = await import('@/services/offline/sync');

const pending = (idCliente, extra = {}) => ({
  idCliente,
  idI: 1,
  idA: 2,
  fecha: '2026-11-09',
  estado: 'pendiente',
  idR: null,
  datos: JSON.stringify({ lectura: 12, observacion: null }),
  ...extra,
});

beforeEach(() => {
  rows.clear();
  updates.length = 0;
  records.syncRecords.mockReset();
  records.updateRecord.mockReset();
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
});

describe('syncPending', () => {
  it('no hace nada sin conexión', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    rows.set('a', pending('a'));
    expect(await syncPending()).toEqual({ enviados: 0 });
    expect(records.syncRecords).not.toHaveBeenCalled();
  });

  it('envía la cola y refleja el estado por resultado del servidor', async () => {
    rows.set('a', pending('a'));
    rows.set('b', pending('b'));
    rows.set('c', pending('c'));
    records.syncRecords.mockResolvedValue({
      resultados: [
        { idCliente: 'a', estado: 'creado', idR: 10 },
        { idCliente: 'b', estado: 'conflicto', idR: 11 },
        { idCliente: 'c', estado: 'rechazado' },
      ],
    });
    const listener = vi.fn();
    const off = onSyncChange(listener);

    expect(await syncPending()).toEqual({ enviados: 2 });

    expect(rows.get('a')).toMatchObject({ estado: 'sincronizado', idR: 10 });
    expect(rows.get('b')).toMatchObject({ estado: 'conflicto', idR: 11 });
    expect(rows.get('c')).toMatchObject({ estado: 'error', idR: null });
    expect(listener).toHaveBeenCalledTimes(1);
    off();
  });

  it('corrige con PUT las mediciones que ya tienen idR y marca error ante 403', async () => {
    rows.set('a', pending('a', { idR: 5 }));
    rows.set('b', pending('b', { idR: 6 }));
    records.updateRecord.mockResolvedValueOnce({}).mockRejectedValueOnce({ status: 403 });

    await syncPending();

    expect(records.updateRecord).toHaveBeenCalledWith(5, { lectura: 12, observacion: null });
    expect(rows.get('a').estado).toBe('sincronizado');
    expect(rows.get('b').estado).toBe('error');
    expect(records.syncRecords).not.toHaveBeenCalled();
  });
});
