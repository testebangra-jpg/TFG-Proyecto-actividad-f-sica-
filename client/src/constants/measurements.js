export const BANDS = { LOW: 'baja', CENTRAL: 'central', HIGH: 'alta' };

export const BAND_MESSAGES = {
  [BANDS.LOW]: 'Franja baja para tu edad',
  [BANDS.CENTRAL]: 'Franja central para tu edad',
  [BANDS.HIGH]: 'Franja alta para tu edad',
};

export const MEASUREMENT_STATES = {
  SYNCED: 'sincronizado',
  PENDING: 'pendiente',
  CONFLICT: 'conflicto',
  ERROR: 'error',
};

export const MEASUREMENT_STATE_LABELS = {
  [MEASUREMENT_STATES.SYNCED]: 'Medido · sincronizado',
  [MEASUREMENT_STATES.PENDING]: 'Medido · pendiente de sincronizar',
  [MEASUREMENT_STATES.CONFLICT]: 'Conflicto: elige el válido',
  [MEASUREMENT_STATES.ERROR]: 'Error al sincronizar',
};
