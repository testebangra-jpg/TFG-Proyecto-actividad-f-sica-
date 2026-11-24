// Motor científico de cálculo (RF-05). JavaScript puro, sin acceso a base de datos.

export function imc(pesoKg, tallaCm) {
  if (!(pesoKg > 0) || !(tallaCm > 0)) return null;
  const m = tallaCm / 100;
  return +(pesoKg / (m * m)).toFixed(2);
}

// Función de distribución normal estándar (Abramowitz-Stegun 7.1.26).
export function normalCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export function zLMS(valor, { L, M, S }) {
  if (!(valor > 0)) return null;
  return L === 0 ? Math.log(valor / M) / S : ((valor / M) ** L - 1) / (L * S);
}

// Interpola L, M y S por edad exacta entre las dos filas más cercanas.
export function parametrosPara(valores, sexo, edad) {
  const filas = valores.filter((v) => v.sexo === sexo).sort((a, b) => a.edad - b.edad);
  if (!filas.length || edad < filas[0].edad || edad > filas[filas.length - 1].edad) return null;
  const sup = filas.findIndex((f) => f.edad >= edad);
  if (filas[sup].edad === edad) return filas[sup];
  const a = filas[sup - 1];
  const b = filas[sup];
  const w = (edad - a.edad) / (b.edad - a.edad);
  const lerp = (x, y) => x + (y - x) * w;
  return { L: lerp(a.L, b.L), M: lerp(a.M, b.M), S: lerp(a.S, b.S) };
}

/**
 * `valores` son las filas de la referencia ya filtradas por actividad.
 * Devuelve null si no hay referencia para esa edad o sexo.
 */
export function calcular({ valor, edad, sexo, valores }) {
  const p = parametrosPara(valores, sexo, edad);
  if (!p) return null;
  const z = zLMS(valor, p);
  if (z === null || !Number.isFinite(z)) return null;
  const zc = Math.max(-4, Math.min(4, z));
  return { z: +zc.toFixed(3), percentil: +(normalCdf(zc) * 100).toFixed(1) };
}

// Franja positiva, sin etiquetas estigmatizantes (CU07).
export function franja(percentil) {
  if (percentil == null) return null;
  if (percentil < 25) return 'baja';
  if (percentil <= 75) return 'central';
  return 'alta';
}

export function edadExacta(fechaNacimiento, fechaMedicion) {
  const n = new Date(fechaNacimiento);
  const m = new Date(fechaMedicion);
  return +((m - n) / (365.25 * 24 * 3600 * 1000)).toFixed(2);
}
