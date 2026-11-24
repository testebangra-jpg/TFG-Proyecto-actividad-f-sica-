import { describe, expect, it } from 'vitest';
import { resolveSave, SAVE_ACTIONS } from '@/utils/resolve-save';

describe('resolveSave', () => {
  it('ignora el valor si ya está en la cola local', () => {
    expect(resolveSave({ local: { lectura: 10 }, value: 10, online: true }).action).toBe(SAVE_ACTIONS.SKIP);
  });

  it('ignora el valor si coincide con el del servidor', () => {
    expect(resolveSave({ server: { lectura: 10, propio: false }, value: 10, online: true }).action).toBe(SAVE_ACTIONS.SKIP);
  });

  it('rechaza corregir una medición ajena', () => {
    const result = resolveSave({ server: { lectura: 9, propio: false }, value: 10, online: true });
    expect(result.action).toBe(SAVE_ACTIONS.REJECT);
    expect(result.message).toMatch(/otra persona/);
  });

  it('exige conexión para corregir una medición ya sincronizada', () => {
    const result = resolveSave({ server: { lectura: 9, propio: true, idR: 4 }, value: 10, online: false });
    expect(result).toMatchObject({ action: SAVE_ACTIONS.REJECT });
  });

  it('actualiza la medición del servidor con su idR cuando es propia y hay red', () => {
    expect(resolveSave({ server: { lectura: 9, propio: true, idR: 4 }, value: 10, online: true })).toEqual({
      action: SAVE_ACTIONS.SAVE,
      idCliente: undefined,
      idR: 4,
    });
  });

  it('reutiliza el idCliente local al corregir una medición pendiente', () => {
    expect(resolveSave({ local: { lectura: 9, idCliente: 'abc' }, value: 10, online: false })).toMatchObject({
      action: SAVE_ACTIONS.SAVE,
      idCliente: 'abc',
    });
  });
});
