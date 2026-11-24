// Avisos de captura en pista: fuera del rango válido o fuera de los límites de alerta de la prueba.
export function measurementWarning(activity, value) {
  if (value == null || Number.isNaN(value)) return null;
  if ((activity.ValorMin != null && value < activity.ValorMin) || (activity.ValorMax != null && value > activity.ValorMax)) {
    return 'Fuera de rango: revisa el valor';
  }
  if ((activity.AlertaMin != null && value < activity.AlertaMin) || (activity.AlertaMax != null && value > activity.AlertaMax)) {
    return 'Valor inusual: confirma que es correcto';
  }
  return null;
}
