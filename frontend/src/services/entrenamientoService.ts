import { httpClient } from '../api/httpClient';
import {
  EntrenamientoRealizado,
  EstadoEntrenamiento,
  EvolucionRutina,
  RegistroEjercicio,
  RegistroEjercicioInput,
  UnidadCarga,
} from '../types/domain';

interface RegistroEjercicioApi {
  ejercicio_id: number;
  ejercicio_nombre: string;
  dia?: string;
  orden?: number;
  series_realizadas: number;
  repeticiones_realizadas: number;
  carga_utilizada: number;
  unidad_carga: UnidadCarga;
  carga_objetivo_planificada: number | null;
  completado?: boolean;
  es_extra?: boolean;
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
  completitud?: {
    completados: number;
    total: number;
    porcentaje: number;
  };
  registros: RegistroEjercicioApi[];
}

interface EvolucionResponseApi {
  deportista_id: number;
  total_sesiones: number;
  rutina_vigente: {
    id: number;
    rutina_base_id: number;
    nombre: string;
    categorias: string[];
  } | null;
  volumen_por_categoria: Array<{
    categoria: string;
    volumen_total: number;
    carga_maxima: number;
    series_totales: number;
    repeticiones_totales: number;
  }>;
  series_temporales: Array<{
    fecha: string;
    ejercicio_id: number;
    ejercicio_nombre: string;
    categoria: string;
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
  dia: r.dia || (r.es_extra ? 'Extra' : 'Día 1'),
  orden: r.orden ?? 1,
  seriesRealizadas: r.series_realizadas,
  repeticionesRealizadas: r.repeticiones_realizadas,
  cargaUtilizada: r.carga_utilizada,
  unidadCarga: r.unidad_carga,
  cargaObjetivoPlanificada: r.carga_objetivo_planificada ?? null,
  completado: r.completado ?? true,
  esExtra: r.es_extra ?? false,
  molestias: r.molestias,
});

const mapRegistroToApi = (r: RegistroEjercicioInput) => ({
  ejercicio_id: r.ejercicioId,
  dia: r.dia || (r.esExtra ? 'Extra' : 'Día 1'),
  orden: r.orden ?? 1,
  series_realizadas: r.seriesRealizadas,
  repeticiones_realizadas: r.repeticionesRealizadas,
  carga_utilizada: r.cargaUtilizada,
  unidad_carga: r.unidadCarga,
  carga_objetivo_planificada: r.cargaObjetivoPlanificada ?? null,
  completado: r.completado ?? true,
  es_extra: r.esExtra ?? false,
  molestias: r.molestias || '',
});

const mapEntrenamiento = (e: EntrenamientoApi): EntrenamientoRealizado => {
  const registros = (e.registros || []).map(mapRegistroFromApi);
  const total = registros.length;
  const completados = registros.filter((r) => r.completado).length;
  return {
    id: e.id,
    deportistaId: e.deportista_id,
    entrenadorId: e.entrenador_id,
    rutinaId: e.rutina_id,
    rutinaNombre: e.rutina_nombre,
    fecha: e.fecha,
    estado: e.estado,
    observaciones: e.observaciones,
    completitud: e.completitud ?? {
      completados,
      total,
      porcentaje: total > 0 ? Math.round((completados / total) * 100) : 0,
    },
    registros,
  };
};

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
    estado?: EstadoEntrenamiento;
    observaciones: string;
    registros: RegistroEjercicioInput[];
  }): Promise<EntrenamientoRealizado> {
    const res = await httpClient.post<EntrenamientoApi>('/entrenamientos', {
      deportista_id: payload.deportistaId,
      rutina_id: payload.rutinaId,
      fecha: payload.fecha,
      estado: payload.estado ?? 'REALIZADO',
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

  async evolucion(deportistaId: number, ejercicioId?: number): Promise<EvolucionRutina> {
    const qs = ejercicioId ? `?ejercicio_id=${ejercicioId}` : '';
    const res = await httpClient.get<EvolucionResponseApi>(
      `/entrenamientos/deportista/${deportistaId}/evolucion${qs}`,
    );
    return {
      deportistaId: res.deportista_id,
      totalSesiones: res.total_sesiones,
      rutinaVigente: res.rutina_vigente
        ? {
            id: res.rutina_vigente.id,
            rutinaBaseId: res.rutina_vigente.rutina_base_id,
            nombre: res.rutina_vigente.nombre,
            categorias: res.rutina_vigente.categorias,
          }
        : null,
      volumenPorCategoria: (res.volumen_por_categoria || []).map((v) => ({
        categoria: v.categoria,
        volumenTotal: v.volumen_total,
        cargaMaxima: v.carga_maxima,
        seriesTotales: v.series_totales,
        repeticionesTotales: v.repeticiones_totales,
      })),
      seriesTemporales: (res.series_temporales || []).map((p) => ({
        fecha: p.fecha,
        ejercicioId: p.ejercicio_id,
        ejercicioNombre: p.ejercicio_nombre,
        categoria: p.categoria,
        cargaMaxima: p.carga_maxima,
        unidadCarga: p.unidad_carga,
        volumenTotal: p.volumen_total,
        seriesRealizadas: p.series_realizadas,
        repeticionesRealizadas: p.repeticiones_realizadas,
      })),
    };
  },
};
