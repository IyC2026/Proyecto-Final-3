import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import {
  HorarioTrabajo,
  obtenerLunesDeSemana,
  ReservaTurno,
  sumarDiasIso,
} from './horario.domain';

describe('schedule domain', () => {
  it('calculates the Monday for Sunday and non-Sunday dates', () => {
    expect(obtenerLunesDeSemana(new Date('2026-12-20T12:00:00'))).toBe('2026-12-14');
    expect(obtenerLunesDeSemana(new Date('2026-12-16T12:00:00'))).toBe('2026-12-14');
    expect(sumarDiasIso('2026-12-14', 7)).toBe('2026-12-21');
  });

  it('validates workday and time ranges and applies optional defaults', () => {
    expect(() =>
      HorarioTrabajo.crear({
        entrenadorId: 1,
        diaSemana: ' ',
        horaInicio: '09:00',
        horaFin: '10:00',
      }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      HorarioTrabajo.crear({
        entrenadorId: 1,
        diaSemana: 'lunes',
        horaInicio: '25:00',
        horaFin: '26:00',
      }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      HorarioTrabajo.crear({
        entrenadorId: 1,
        diaSemana: 'lunes',
        horaInicio: '10:00',
        horaFin: '09:00',
      }),
    ).toThrow(BusinessRuleViolationException);

    const horario = HorarioTrabajo.crear({
      entrenadorId: 1,
      diaSemana: ' lunes ',
      horaInicio: '09:00',
      horaFin: '10:00',
    });
    expect(horario.id).toBeNull();
    expect(horario.diaSemana).toBe('lunes');
    expect(horario.notas).toBe('');
  });

  it('validates reservation dates and accepts only current or next week when requested', () => {
    expect(() =>
      ReservaTurno.crear({
        horarioId: 1,
        deportistaId: 2,
        deportistaNombre: 'Deportista',
        semanaInicio: 'invalid',
      }),
    ).toThrow(BusinessRuleViolationException);

    const referencia = new Date('2026-12-16T12:00:00');
    const lunesActual = obtenerLunesDeSemana(referencia);
    const lunesProximo = sumarDiasIso(lunesActual, 7);
    const actual = ReservaTurno.crear({
      horarioId: 1,
      deportistaId: 2,
      deportistaNombre: 'Ana',
      semanaInicio: lunesActual,
      validarSemana: true,
      fechaReferencia: referencia,
      createdAt: referencia,
    });
    const proxima = ReservaTurno.crear({
      horarioId: 1,
      deportistaId: 2,
      deportistaNombre: '',
      semanaInicio: lunesProximo,
      validarSemana: true,
      fechaReferencia: referencia,
    });

    expect(actual.deportistaNombre).toBe('Ana');
    expect(actual.createdAt).toBe(referencia);
    expect(proxima.deportistaNombre).toBe('Deportista');
    expect(proxima.createdAt).toBeInstanceOf(Date);
    expect(() =>
      ReservaTurno.crear({
        horarioId: 1,
        deportistaId: 2,
        deportistaNombre: 'Deportista',
        semanaInicio: sumarDiasIso(lunesActual, 14),
        validarSemana: true,
        fechaReferencia: referencia,
      }),
    ).toThrow(BusinessRuleViolationException);
  });

  it('defaults the reference date when validating a reservation week', () => {
    expect(() =>
      ReservaTurno.crear({
        horarioId: 1,
        deportistaId: 2,
        deportistaNombre: 'Deportista',
        semanaInicio: obtenerLunesDeSemana(new Date()),
        validarSemana: true,
      }),
    ).not.toThrow();
  });
});
