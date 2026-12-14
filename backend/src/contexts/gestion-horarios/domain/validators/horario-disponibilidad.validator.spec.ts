import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { HorarioDisponibilidadValidator } from './horario-disponibilidad.validator';

describe('HorarioDisponibilidadValidator', () => {
  const mitadDeSemana = new Date('2026-12-16T12:00:00');

  it('allows days in a future week and the current day', () => {
    expect(() =>
      HorarioDisponibilidadValidator.validarDiaNoHaPasado(
        'lunes',
        '2026-12-21',
        mitadDeSemana,
      ),
    ).not.toThrow();
    expect(() =>
      HorarioDisponibilidadValidator.validarDiaNoHaPasado(
        'miércoles',
        '2026-12-14',
        mitadDeSemana,
      ),
    ).not.toThrow();
  });

  it('rejects a past day in the current week', () => {
    expect(() =>
      HorarioDisponibilidadValidator.validarDiaNoHaPasado(
        'martes',
        '2026-12-14',
        mitadDeSemana,
      ),
    ).toThrow(BusinessRuleViolationException);
  });

  it('does not reject an unrecognized day name', () => {
    expect(() =>
      HorarioDisponibilidadValidator.validarDiaNoHaPasado(
        'día inválido',
        '2026-12-14',
        mitadDeSemana,
      ),
    ).not.toThrow();
  });
});
