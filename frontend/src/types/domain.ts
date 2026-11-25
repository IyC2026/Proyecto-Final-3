export type RolUsuario = 'PERSONAL_TRAINER' | 'DEPORTISTA' | 'ADMIN';
export type UnidadCarga = 'kg' | 'lb' | 'corporal';
export type EstadoEntrenamiento = 'EN_PROGRESO' | 'REALIZADO';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface Deportista {
  id: number;
  usuarioId: number;
  entrenadorId: number;
  nombre: string;
  email: string;
  objetivo: string;
  activo: boolean;
}

export interface Ejercicio {
  id: number;
  nombre: string;
  descripcion: string;
  grupoMuscular: string;
}

export interface EjercicioPlanificado {
  ejercicioId: number;
  ejercicioNombre: string;
  series: number;
  repeticiones: number;
  cargaObjetivo: number;
  unidadCarga: UnidadCarga;
  orden: number;
}

export interface EjercicioPlanificadoInput {
  ejercicioId: number;
  series: number;
  repeticiones: number;
  cargaObjetivo: number;
  unidadCarga: UnidadCarga;
  orden: number;
}

export interface Rutina {
  id: number;
  nombre: string;
  descripcion: string;
  entrenadorId: number;
  esBase: boolean;
  ejercicios: EjercicioPlanificado[];
}

export interface AdaptacionIndividual {
  id: number;
  rutinaBaseId: number;
  rutinaNombre: string;
  deportistaId: number;
  entrenadorId: number;
  notas: string;
  ejercicios: EjercicioPlanificado[];
}

export interface RegistroEjercicio {
  ejercicioId: number;
  ejercicioNombre: string;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  cargaObjetivoPlanificada: number | null;
  molestias: string;
}

export interface RegistroEjercicioInput {
  ejercicioId: number;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  cargaObjetivoPlanificada?: number | null;
  molestias?: string;
}

export interface EntrenamientoRealizado {
  id: number;
  deportistaId: number;
  entrenadorId: number;
  rutinaId: number | null;
  rutinaNombre: string | null;
  fecha: string;
  estado: EstadoEntrenamiento;
  observaciones: string;
  registros: RegistroEjercicio[];
}

export interface PuntoEvolucion {
  fecha: string;
  ejercicioId: number;
  ejercicioNombre: string;
  cargaMaxima: number;
  unidadCarga: UnidadCarga;
  volumenTotal: number;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
}

export interface HorarioTrabajo {
  id: number;
  entrenadorId: number;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  notas: string;
}
