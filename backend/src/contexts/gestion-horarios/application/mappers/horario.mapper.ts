import { HorarioTrabajo, ReservaTurno } from '../../domain/horario.domain';

export class HorarioMapper {
  static toDto(h: HorarioTrabajo) {
    return {
      id: h.id,
      entrenador_id: h.entrenadorId,
      dia_semana: h.diaSemana,
      hora_inicio: h.horaInicio,
      hora_fin: h.horaFin,
      notas: h.notas,
    };
  }

  static reservaToDto(r: ReservaTurno) {
    return {
      id: r.id,
      horario_id: r.horarioId,
      deportista_id: r.deportistaId,
      deportista_nombre: r.deportistaNombre,
      semana_inicio: r.semanaInicio,
      created_at: r.createdAt.toISOString(),
    };
  }
}
