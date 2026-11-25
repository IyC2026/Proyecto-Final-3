import { httpClient } from '../api/httpClient';
import {
  EntrenamientoRealizado,
  EstadoEntrenamiento,
  PuntoEvolucion,
  RegistroEjercicio,
  RegistroEjercicioInput,
  UnidadCarga,
} from '../types/domain';

interface RegistroEjercicioApi {
  ejercicio_id: number;
  ejercicio_nombre: string;
  series_realizadas: number;
  repeticiones_realizadas: number;
  carga_utilizada: number;
  unidad_carga: UnidadCarga;
  carga_objetivo_planificada: number | null;
  molestias: string;
}

interface EntrenamientoApi {
  id: number;
  deportista_id: number;
  entrenador_id: number;
  rutina_id: number | null;
  rutina_nombre: string | null;
  fecha: string;
  estado: EstadoEntrenamiento;
  observaciones: string;
  registros: RegistroEjercicioApi[];
}

interface EvolucionResponseApi {
  deportista_id: number;
  total_sesiones: number;
  series_temporales: Array<{
    fecha: string;
    ejercicio_id: number;
    ejercicio_nombre: string;
    carga_maxima: number;
    unidad_carga: UnidadCarga;
    volumen_total: number;
    series_realizadas: number;
    repeticiones_realizadas: number;
  }>;
}

const mapRegistroFromApi = (r: RegistroEjercicioApi): RegistroEjercicio => ({
  ejercicioId: r.ejercicio_id,
  ejercicioNombre: r.ejercicio_nombre,
  seriesRealizadas: r.series_realizadas,
  repeticionesRealizadas: r.repeticiones_realizadas,
  cargaUtilizada: r.carga_utilizada,
  unidadCarga: r.unidad_carga,
  cargaObjetivoPlanificada: r.carga_objetivo_planificada ?? null,
  molestias: r.molestias,
});

const mapRegistroToApi = (r: RegistroEjercicioInput) => ({
  ejercicio_id: r.ejercicioId,
  series_realizadas: r.seriesRealizadas,
  repeticiones_realizadas: r.repeticionesRealizadas,
  carga_utilizada: r.cargaUtilizada,
  unidad_carga: r.unidadCarga,
  carga_objetivo_planificada: r.cargaObjetivoPlanificada ?? null,
  molestias: r.molestias || '',
});

const mapEntrenamiento = (e: EntrenamientoApi): EntrenamientoRealizado => ({
  id: e.id,
  deportistaId: e.deportista_id,
  entrenadorId: e.entrenador_id,
  rutinaId: e.rutina_id,
  rutinaNombre: e.rutina_nombre,
  fecha: e.fecha,
  estado: e.estado,
  observaciones: e.observaciones,
  registros: (e.registros || []).map(mapRegistroFromApi),
});

export const entrenamientoService = {
  async iniciar(payload: {
    deportistaId: number;
    rutinaId?: number;
    observaciones?: string;
  }): Promise<EntrenamientoRealizado> {
    const res = await httpClient.post<EntrenamientoApi>('/entrenamientos/iniciar', {
      deportista_id: payload.deportistaId,
      rutina_id: payload.rutinaId,
      observaciones: payload.observaciones || '',
    });
    return mapEntrenamiento(res);
  },

  async finalizar(
    entrenamientoId: number,
    payload: {
      observaciones: string;
      registros: RegistroEjercicioInput[];
    },
  ): Promise<EntrenamientoRealizado> {
    const res = await httpClient.post<EntrenamientoApi>(
      `/entrenamientos/${entrenamientoId}/finalizar`,
      {
        observaciones: payload.observaciones,
        registros: payload.registros.map(mapRegistroToApi),
      },
    );
    return mapEntrenamiento(res);
  },

  async listarEnProgreso(deportistaId: number): Promise<EntrenamientoRealizado[]> {
    const rows = await httpClient.get<EntrenamientoApi[]>(
      `/entrenamientos/deportista/${deportistaId}/en-progreso`,
    );
    return rows.map(mapEntrenamiento);
  },

  async registrar(payload: {
    deportistaId: number;
    rutinaId?: number;
    fecha: string;
    observaciones: string;
    registros: RegistroEjercicioInput[];
  }): Promise<EntrenamientoRealizado> {
    const res = await httpClient.post<EntrenamientoApi>('/entrenamientos', {
      deportista_id: payload.deportistaId,
      rutina_id: payload.rutinaId,
      fecha: payload.fecha,
      observaciones: payload.observaciones,
      registros: payload.registros.map(mapRegistroToApi),
    });
    return mapEntrenamiento(res);
  },

  async actualizar(
    id: number,
    payload: {
      observaciones: string;
      registros: RegistroEjercicioInput[];
    },
  ): Promise<EntrenamientoRealizado> {
    const res = await httpClient.put<EntrenamientoApi>(`/entrenamientos/${id}`, {
      observaciones: payload.observaciones,
      registros: payload.registros.map(mapRegistroToApi),
    });
    return mapEntrenamiento(res);
  },

  async historial(deportistaId: number): Promise<EntrenamientoRealizado[]> {
    const rows = await httpClient.get<EntrenamientoApi[]>(
      `/entrenamientos/deportista/${deportistaId}/historial`,
    );
    return rows.map(mapEntrenamiento);
  },

  async evolucion(deportistaId: number, ejercicioId?: number): Promise<PuntoEvolucion[]> {
    const qs = ejercicioId ? `?ejercicio_id=${ejercicioId}` : '';
    const res = await httpClient.get<EvolucionResponseApi>(
      `/entrenamientos/deportista/${deportistaId}/evolucion${qs}`,
    );
    return (res.series_temporales || []).map((p) => ({
      fecha: p.fecha,
      ejercicioId: p.ejercicio_id,
      ejercicioNombre: p.ejercicio_nombre,
      cargaMaxima: p.carga_maxima,
      unidadCarga: p.unidad_carga,
      volumenTotal: p.volumen_total,
      seriesRealizadas: p.series_realizadas,
      repeticionesRealizadas: p.repeticiones_realizadas,
    }));
  },
};
