export const todayIso = () => new Date().toISOString().slice(0, 10);

export const parseDecimal = (text) => Number(String(text).replace(',', '.'));

export const fullName = (person) => [person.nombre, person.apellido1, person.apellido2].filter(Boolean).join(' ');

export const groupLabel = (group) => `${group.Curso} ${group.Etiqueta}`;

export const plural = (n, singular, pluralForm) => (n === 1 ? singular : pluralForm);

export const toggleValue = (list, value) => (list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);

export const nullIfEmpty = (value) => (value === '' ? null : Number(value));
