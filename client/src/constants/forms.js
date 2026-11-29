export const TEACHER_FIELDS = [
  { name: 'nif', label: 'NIF', required: true },
  { name: 'nombre', label: 'Nombre', required: true },
  { name: 'apellido1', label: 'Primer apellido', required: true },
  { name: 'apellido2', label: 'Segundo apellido' },
  { name: 'correo', label: 'Correo institucional', required: true },
];

export const CENTER_FIELDS = [
  { name: 'codigoCentro', label: 'Código de centro', required: true },
  { name: 'nombre', label: 'Nombre', required: true },
  { name: 'localidad', label: 'Localidad' },
  { name: 'provincia', label: 'Provincia' },
];

export const ACTIVITY_FIELDS = [
  { name: 'clave', label: 'Clave', required: true },
  { name: 'nombre', label: 'Nombre', required: true },
  { name: 'unidad', label: 'Unidad' },
  { name: 'valorMin', label: 'Rango válido mín.' },
  { name: 'valorMax', label: 'Rango válido máx.' },
  { name: 'alertaMin', label: 'Alerta mín.' },
  { name: 'alertaMax', label: 'Alerta máx.' },
  {
    name: 'nivel',
    label: 'Nivel',
    type: 'select',
    options: [
      { value: 'basico', label: 'Básico' },
      { value: 'avanzado', label: 'Avanzado' },
    ],
  },
];

export const ACTIVITY_EDIT_FIELDS = [
  { name: 'nombre', label: 'Nombre', required: true },
  { name: 'unidad', label: 'Unidad' },
  { name: 'valorMin', label: 'Rango válido mín.' },
  { name: 'valorMax', label: 'Rango válido máx.' },
  { name: 'alertaMin', label: 'Alerta mín.' },
  { name: 'alertaMax', label: 'Alerta máx.' },
  {
    name: 'nivel',
    label: 'Nivel',
    type: 'select',
    options: [
      { value: 'basico', label: 'Básico' },
      { value: 'avanzado', label: 'Avanzado' },
    ],
  },
];

export const EMPTY_STUDENT = { nif: '', nombre: '', apellido1: '', apellido2: '', fechaNac: '', sexo: 'F', idGr: '' };

export const PROJECT_FIELDS = [
  { name: 'nombre', label: 'Nombre del proyecto', required: true },
  { name: 'descripcion', label: 'Descripción' },
  { name: 'fechaInicio', label: 'Fecha de inicio', required: true, placeholder: 'AAAA-MM-DD' },
  { name: 'fechaFin', label: 'Fecha de fin', placeholder: 'AAAA-MM-DD' },
];
