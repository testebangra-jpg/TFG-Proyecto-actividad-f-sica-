export const PROFILES = {
  ADMIN: 'admin',
  RESEARCH: 'investigacion',
  EDUCATION_ADMIN: 'admin_educativa',
  PRINCIPAL: 'direccion',
  TEACHER: 'profesorado',
  FAMILY: 'familia',
} as const;

export type Profile = (typeof PROFILES)[keyof typeof PROFILES];

export const K_ANONYMITY = 10;
