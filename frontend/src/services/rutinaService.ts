import { httpClient } from '../api/httpClient';
import {
  AdaptacionIndividual,
  EjercicioPlanificado,
  EjercicioPlanificadoInput,
  Rutina,
  UnidadCarga,
} from '../types/domain';

interface EjercicioPlanificadoApi {
  ejercicio_id: number;
  ejercicio_nombre: string;
  dia?: string;
  series: number;
  repeticiones: number;
  carga_objetivo: number;
  unidad_carga: UnidadCarga;
  orden: number;
  nota?: string;
}

interface RutinaApi {
  id: number;
  nombre: string;
  descripcion: string;
  entrenador_id: number;
  es_base: boolean;
  activo: boolean;
  ejercicios: EjercicioPlanificadoApi[];
}

interface AdaptacionApi {
  id: number;
  rutina_base_id: number;
  rutina_nombre: string;
  deportista_id: number;
  entrenador_id: number;
  notas: string;
  activa?: boolean;
  fecha_asignacion?: string;
  fecha_desasignacion?: string | null;
  ejercicios: EjercicioPlanificadoApi[];
}

const mapEjFromApi = (e: EjercicioPlanificadoApi): EjercicioPlanificado => ({
  ejercicioId: e.ejercicio_id,
  ejercicioNombre: e.ejercicio_nombre,
  dia: e.dia || 'Día 1',
  series: e.series,
  repeticiones: e.repeticiones,
  cargaObjetivo: e.carga_objetivo,
  unidadCarga: e.unidad_carga,
  orden: e.orden,
  nota: e.nota || '',
});

const mapEjToApi = (e: EjercicioPlanificadoInput) => ({
  ejercicio_id: e.ejercicioId,
  dia: e.dia || 'Día 1',
  series: e.series,
  repeticiones: e.repeticiones,
  carga_objetivo: e.cargaObjetivo ?? 0,
  unidad_carga: e.unidadCarga ?? 'kg',
  orden: e.orden,
  nota: e.nota || '',
});

const mapRutina = (r: RutinaApi): Rutina => ({
  id: r.id,
  nombre: r.nombre,
  descripcion: r.descripcion,
  entrenadorId: r.entrenador_id,
  esBase: r.es_base,
  activo: r.activo ?? true,
  ejercicios: (r.ejercicios || []).map(mapEjFromApi),
});

const mapAdaptacion = (a: AdaptacionApi): AdaptacionIndividual => ({
  id: a.id,
  rutinaBaseId: a.rutina_base_id,
  rutinaNombre: a.rutina_nombre,
  deportistaId: a.deportista_id,
  entrenadorId: a.entrenador_id,
  notas: a.notas,
  activa: a.activa ?? true,
  fechaAsignacion: a.fecha_asignacion || new Date().toISOString(),
  fechaDesasignacion: a.fecha_desasignacion ?? null,
  ejercicios: (a.ejercicios || []).map(mapEjFromApi),
});

export const rutinaService = {
  async listar(incluirInactivas = false): Promise<Rutina[]> {
    const qs = incluirInactivas ? '?incluir_inactivas=true' : '';
    const rows = await httpClient.get<RutinaApi[]>(`/rutinas${qs}`);
    return rows.map(mapRutina);
  },

  async eliminar(id: number): Promise<Rutina> {
    return mapRutina(await httpClient.delete<RutinaApi>(`/rutinas/${id}`));
  },

  async reactivar(id: number): Promise<Rutina> {
    return mapRutina(await httpClient.patch<RutinaApi>(`/rutinas/${id}/reactivar`));
  },

  async crear(payload: {
    nombre: string;
    descripcion: string;
    ejercicios: EjercicioPlanificadoInput[];
  }): Promise<Rutina> {
    const r = await httpClient.post<RutinaApi>('/rutinas', {
      nombre: payload.nombre,
      descripcion: payload.descripcion,
      ejercicios: payload.ejercicios.map(mapEjToApi),
    });
    return mapRutina(r);
  },

  async actualizar(
    id: number,
    payload: {
      nombre: string;
      descripcion: string;
      ejercicios: EjercicioPlanificadoInput[];
    },
  ): Promise<Rutina> {
    const r = await httpClient.put<RutinaApi>(`/rutinas/${id}`, {
      nombre: payload.nombre,
      descripcion: payload.descripcion,
      ejercicios: payload.ejercicios.map(mapEjToApi),
    });
    return mapRutina(r);
  },

  async adaptar(
    rutinaBaseId: number,
    deportistaId: number,
    notas: string,
    ejercicios?: EjercicioPlanificadoInput[],
  ): Promise<AdaptacionIndividual> {
    const a = await httpClient.post<AdaptacionApi>(`/rutinas/${rutinaBaseId}/adaptar`, {
      deportista_id: deportistaId,
      notas,
      ejercicios: ejercicios?.map(mapEjToApi),
    });
    return mapAdaptacion(a);
  },

  async actualizarAdaptacion(
    adaptacionId: number,
    notas: string,
    ejercicios: EjercicioPlanificadoInput[],
  ): Promise<AdaptacionIndividual> {
    const a = await httpClient.put<AdaptacionApi>(`/rutinas/adaptaciones/${adaptacionId}`, {
      notas,
      ejercicios: ejercicios.map(mapEjToApi),
    });
    return mapAdaptacion(a);
  },

  async desasignarAdaptacion(adaptacionId: number): Promise<AdaptacionIndividual> {
    const a = await httpClient.patch<AdaptacionApi>(
      `/rutinas/adaptaciones/${adaptacionId}/desasignar`,
    );
    return mapAdaptacion(a);
  },

  async reasignarAdaptacion(adaptacionId: number): Promise<AdaptacionIndividual> {
    const a = await httpClient.patch<AdaptacionApi>(
      `/rutinas/adaptaciones/${adaptacionId}/reasignar`,
    );
    return mapAdaptacion(a);
  },

  async listarPorDeportista(
    deportistaId: number,
    incluirInactivas = false,
  ): Promise<AdaptacionIndividual[]> {
    const qs = incluirInactivas ? '?incluir_inactivas=true' : '';
    const rows = await httpClient.get<AdaptacionApi[]>(`/rutinas/deportista/${deportistaId}${qs}`);
    return rows.map(mapAdaptacion);
  },
};
