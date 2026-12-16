import { HorarioTrabajo, ReservaTurno } from '../../domain/horario.domain';
import { HorarioOrmEntity, ReservaTurnoOrmEntity } from './horario.orm-entity';

describe('schedule ORM entity mappings', () => {
  it('preserves aggregate ids when mapping to persistence entities', () => {
    const horario = HorarioTrabajo.crear({
      id: 5,
      entrenadorId: 22,
      diaSemana: 'lunes',
      horaInicio: '09:00',
      horaFin: '10:00',
    });
    const reserva = ReservaTurno.crear({
      id: 8,
      horarioId: 5,
      deportistaId: 10,
      deportistaNombre: 'Deportista',
      semanaInicio: '2026-12-14',
    });

    expect(HorarioOrmEntity.fromDomain(horario).id).toBe(5);
    expect(ReservaTurnoOrmEntity.fromDomain(reserva).id).toBe(8);
  });
});
