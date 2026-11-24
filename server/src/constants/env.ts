const read = (name: string, fallback = ''): string => process.env[name] ?? fallback;

export const EXEC_ENVIRONMENT = {
  get LOCAL() {
    return read('EXEC_ENVIRONMENT', 'LOCAL') === 'LOCAL';
  },
  get PROD() {
    return read('EXEC_ENVIRONMENT') === 'PROD';
  },
};

export const PORT = (): number => Number(read('PORT', '3000'));
export const CORS_ORIGINS = (): string[] =>
  read('CORS_ORIGINS', 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
export const PROJECT_VERSION = '0.2.0';

// En PROD los secretos son obligatorios; en el resto hay valores de desarrollo.
export function secret(name: 'ARAFIT_TOKEN_SECRET' | 'ARAFIT_ID_KEY', devValue: string): string {
  const value = process.env[name];
  if (value) return value;
  if (EXEC_ENVIRONMENT.PROD) throw new Error(`Falta la variable de entorno obligatoria ${name}`);
  return devValue;
}
