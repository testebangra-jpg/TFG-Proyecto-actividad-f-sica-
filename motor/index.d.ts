export interface ParametrosLMS {
  L: number;
  M: number;
  S: number;
}

export interface FilaReferencia extends ParametrosLMS {
  sexo: string;
  edad: number;
}

export interface ResultadoLMS {
  z: number;
  percentil: number;
}

export type Franja = 'baja' | 'central' | 'alta';

export function imc(pesoKg: number, tallaCm: number): number | null;
export function normalCdf(z: number): number;
export function zLMS(valor: number, params: ParametrosLMS): number | null;
export function parametrosPara(valores: FilaReferencia[], sexo: string, edad: number): ParametrosLMS | null;
export function calcular(args: { valor: number; edad: number; sexo: string; valores: FilaReferencia[] }): ResultadoLMS | null;
export function franja(percentil: number | null | undefined): Franja | null;
export function edadExacta(fechaNacimiento: string, fechaMedicion: string): number;
