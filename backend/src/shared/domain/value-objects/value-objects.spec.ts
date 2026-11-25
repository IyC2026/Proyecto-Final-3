import { BusinessRuleViolationException } from '../exceptions/domain.exception';
import { Carga } from './carga.vo';
import {
  CantidadRepeticiones,
  CantidadSeries,
  FechaEntrenamiento,
} from './entrenamiento-parametros.vo';

describe('Value Objects de Entrenamiento (R6, R11, R17)', () => {
  it('Carga rechaza valores negativos (R17) y redondea a 2 decimales', () => {
    expect(() => Carga.crear(-5, 'kg')).toThrow(BusinessRuleViolationException);
    const c = Carga.crear(72.567, 'kg');
    expect(c.valor).toBe(72.57);
    expect(c.unidad).toBe('kg');
    expect(Carga.corporal().unidad).toBe('corporal');
  });

  it('CantidadSeries y CantidadRepeticiones rechazan <= 0 o no enteros (R6)', () => {
    expect(() => CantidadSeries.crear(0)).toThrow(BusinessRuleViolationException);
    expect(() => CantidadSeries.crear(-2)).toThrow(BusinessRuleViolationException);
    expect(() => CantidadSeries.crear(2.5)).toThrow(BusinessRuleViolationException);
    expect(() => CantidadRepeticiones.crear(0)).toThrow(BusinessRuleViolationException);
    expect(CantidadSeries.crear(4).valor).toBe(4);
    expect(CantidadRepeticiones.crear(12).valor).toBe(12);
  });

  it('FechaEntrenamiento rechaza fechas inválidas (R11)', () => {
    expect(() => FechaEntrenamiento.crear('no-es-fecha')).toThrow(BusinessRuleViolationException);
    const fecha = FechaEntrenamiento.crear('2026-11-24T10:00:00.000Z');
    expect(fecha.toISOString()).toBe('2026-11-24T10:00:00.000Z');
  });
});
