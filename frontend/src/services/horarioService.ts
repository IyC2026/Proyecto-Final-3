import { httpClient } from '../api/httpClient';
import { HorarioTrabajo, ReservaTurno } from '../types/domain';

interface HorarioApi {
  id: number;
  entrenador_id: number;
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
  notas: string;
}

interface ReservaTurnoApi {
  id: number;
  horario_id: number;
  deportista_id: number;
  deportista_nombre: string;
  semana_inicio: string;
  created_at: string;
}

const fromApi = (h: HorarioApi): HorarioTrabajo => ({
  id: h.id,
  entrenadorId: h.entrenador_id,
  diaSemana: h.dia_semana,
  horaInicio: h.hora_inicio,
  horaFin: h.hora_fin,
  notas: h.notas,
});

const reservaFromApi = (r: ReservaTurnoApi): ReservaTurno => ({
  id: r.id,
  horarioId: r.horario_id,
  deportistaId: r.deportista_id,
  deportistaNombre: r.deportista_nombre,
  semanaInicio: r.semana_inicio,
  createdAt: r.created_at,
});

export const horarioService = {
  async listar(): Promise<HorarioTrabajo[]> {
    const rows = await httpClient.get<HorarioApi[]>('/horarios');
    return rows.map(fromApi);
  },

  async crear(
    diaSemana: string,
    horaInicio: string,
    horaFin: string,
    notas: string,
  ): Promise<HorarioTrabajo> {
    const row = await httpClient.post<HorarioApi>('/horarios', {
      dia_semana: diaSemana,
      hora_inicio: horaInicio,
      hora_fin: horaFin,
      notas,
    });
    return fromApi(row);
  },

  async eliminar(id: number): Promise<void> {
    await httpClient.delete(`/horarios/${id}`);
  },

  async listarReservas(): Promise<ReservaTurno[]> {
    const rows = await httpClient.get<ReservaTurnoApi[]>('/horarios/reservas');
    return rows.map(reservaFromApi);
  },

  async pedirTurno(horarioId: number, semanaInicio: string): Promise<ReservaTurno> {
    const row = await httpClient.post<ReservaTurnoApi>('/horarios/reservas', {
      horario_id: horarioId,
      semana_inicio: semanaInicio,
    });
    return reservaFromApi(row);
  },

  async cancelarTurno(id: number): Promise<void> {
    await httpClient.delete(`/horarios/reservas/${id}`);
  },
};
