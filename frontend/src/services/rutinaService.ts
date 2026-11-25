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
  series: number;
  repeticiones: number;
  carga_objetivo: number;
  unidad_carga: UnidadCarga;
  orden: number;
}

interface RutinaApi {
  id: number;
  nombre: string;
  descripcion: string;
  entrenador_id: number;
  es_base: boolean;
  ejercicios: EjercicioPlanificadoApi[];
}

interface AdaptacionApi {
  id: number;
  rutina_base_id: number;
  rutina_nombre: string;
  deportista_id: number;
  entrenador_id: number;
  notas: string;
  ejercicios: EjercicioPlanificadoApi[];
}

const mapEjFromApi = (e: EjercicioPlanificadoApi): EjercicioPlanificado => ({
  ejercicioId: e.ejercicio_id,
  ejercicioNombre: e.ejercicio_nombre,
  series: e.series,
  repeticiones: e.repeticiones,
  cargaObjetivo: e.carga_objetivo,
  unidadCarga: e.unidad_carga,
  orden: e.orden,
});

const mapEjToApi = (e: EjercicioPlanificadoInput) => ({
  ejercicio_id: e.ejercicioId,
  series: e.series,
  repeticiones: e.repeticiones,
  carga_objetivo: e.cargaObjetivo,
  unidad_carga: e.unidadCarga,
  orden: e.orden,
});

const mapRutina = (r: RutinaApi): Rutina => ({
  id: r.id,
  nombre: r.nombre,
  descripcion: r.descripcion,
  entrenadorId: r.entrenador_id,
  esBase: r.es_base,
  ejercicios: (r.ejercicios || []).map(mapEjFromApi),
});

const mapAdaptacion = (a: AdaptacionApi): AdaptacionIndividual => ({
  id: a.id,
  rutinaBaseId: a.rutina_base_id,
  rutinaNombre: a.rutina_nombre,
  deportistaId: a.deportista_id,
  entrenadorId: a.entrenador_id,
  notas: a.notas,
  ejercicios: (a.ejercicios || []).map(mapEjFromApi),
});

export const rutinaService = {
  async listar(): Promise<Rutina[]> {
    const rows = await httpClient.get<RutinaApi[]>('/rutinas');
    return rows.map(mapRutina);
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

  async listarPorDeportista(deportistaId: number): Promise<AdaptacionIndividual[]> {
    const rows = await httpClient.get<AdaptacionApi[]>(`/rutinas/deportista/${deportistaId}`);
    return rows.map(mapAdaptacion);
  },
};
