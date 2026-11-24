export const now = (): string => new Date().toISOString();
export const today = (): string => new Date().toISOString().slice(0, 10);
export const isValidDate = (value?: string | null): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') && !Number.isNaN(Date.parse(value as string));
