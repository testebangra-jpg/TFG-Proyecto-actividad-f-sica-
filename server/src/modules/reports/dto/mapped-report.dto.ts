import { Franja } from '@arafit/motor';

export interface HistoryPoint {
  fecha: string;
  valor: number;
  percentil: number | null;
}

export interface TestReport {
  clave: string;
  nombre: string;
  unidad: string | null;
  valor: number | null;
  fechaLectura: string;
  percentil: number | null;
  z: number | null;
  franja: Franja | null;
  mensaje: string;
  historico: HistoryPoint[];
  fueraDeRango?: boolean;
}

export interface EnrollmentRecord {
  centro: string;
  grupo: string;
  cursoEscolar: string;
  fechaAlta: string;
  fechaBaja: string | null;
}

export interface IndividualReport {
  idI: number;
  escolar: string;
  centro: string;
  grupo: string | null;
  fecha: string | null;
  fechas: string[];
  referencia: { nombre: string; version: string; fuente: string | null } | null;
  pruebas: TestReport[];
  historialAcademico: EnrollmentRecord[];
}

export interface GroupTestReport {
  clave: string;
  nombre: string;
  unidad: string | null;
  n: number;
  oculto: boolean;
  mediana?: number;
  media?: number;
  franjas?: Record<'baja' | 'central' | 'alta' | 'sinReferencia', number>;
}

export interface GroupReport {
  grupo: string;
  kAnonimato: number;
  pruebas: GroupTestReport[];
}
