import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api } from '@/services/http';
import { setToken } from '@/services/token';

afterEach(() => {
  vi.unstubAllGlobals();
  setToken(null);
});

const respond = (status, body) => vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });

describe('api', () => {
  it('envía el token y el cuerpo JSON bajo /api', async () => {
    const fetchMock = respond(200, { ok: true });
    vi.stubGlobal('fetch', fetchMock);
    setToken('tok');
    await api('/x', { method: 'POST', body: { a: 1 } });
    expect(fetchMock).toHaveBeenCalledWith('/api/x', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer tok' },
      body: '{"a":1}',
    });
  });

  it('lanza ApiError con estado y cuerpo del servidor', async () => {
    vi.stubGlobal('fetch', respond(409, { error: 'Duplicado', duplicadoDe: 3 }));
    await expect(api('/x')).rejects.toMatchObject({ status: 409, message: 'Duplicado', body: { duplicadoDe: 3 } });
  });

  it('traduce un fallo de red a ApiError de estado 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    const error = await api('/x').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
  });
});
