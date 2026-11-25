import { httpClient } from '../api/httpClient';
import { HorarioTrabajo } from '../types/domain';

interface HorarioApi {
  id: number;
  entrenador_id: number;
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
  notas: string;
}

const fromApi = (h: HorarioApi): HorarioTrabajo => ({
  id: h.id,
  entrenadorId: h.entrenador_id,
  diaSemana: h.dia_semana,
  horaInicio: h.hora_inicio,
  horaFin: h.hora_fin,
  notas: h.notas,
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
};
