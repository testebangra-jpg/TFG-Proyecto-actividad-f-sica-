export const isValidNif = (nif?: string | null): boolean => /^[0-9XYZ][0-9]{7}[A-Z]$/i.test(nif ?? '');
