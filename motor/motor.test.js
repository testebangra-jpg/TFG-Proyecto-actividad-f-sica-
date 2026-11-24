import { describe, expect, it } from 'vitest';
import { calcular, edadExacta, franja, imc, normalCdf, zLMS } from './index.js';

const valores = [
  { sexo: 'F', edad: 10, L: 1, M: 100, S: 0.1 },
  { sexo: 'F', edad: 12, L: 1, M: 120, S: 0.1 },
];

describe('motor de cálculo', () => {
  it('IMC conocido', () => expect(imc(60, 170)).toBe(20.76));
  it('Z con L=1: (v/M - 1)/S', () => expect(zLMS(110, { L: 1, M: 100, S: 0.1 })).toBeCloseTo(1, 6));
  it('Z con L=0 usa logaritmo', () => expect(zLMS(100, { L: 0, M: 100, S: 0.1 })).toBeCloseTo(0, 6));
  it('percentil 50 en la mediana', () => expect(normalCdf(0)).toBeCloseTo(0.5, 5));
  it('Z=1 → percentil ≈ 84.1', () => {
    expect(calcular({ valor: 110, edad: 10, sexo: 'F', valores }).percentil).toBeCloseTo(84.1, 0);
  });
  it('interpola por edad exacta', () => {
    expect(calcular({ valor: 110, edad: 11, sexo: 'F', valores }).z).toBeCloseTo(0, 3);
  });
  it('sin referencia para la edad o el sexo devuelve null', () => {
    expect(calcular({ valor: 100, edad: 15, sexo: 'F', valores })).toBeNull();
    expect(calcular({ valor: 100, edad: 10, sexo: 'M', valores })).toBeNull();
  });
  it('franjas', () => expect([franja(10), franja(50), franja(90)]).toEqual(['baja', 'central', 'alta']));
  it('edad exacta', () => expect(edadExacta('2013-03-15', '2026-03-15')).toBeCloseTo(13, 1));
});
