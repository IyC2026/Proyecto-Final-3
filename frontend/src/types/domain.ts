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

export interface CategoriaEjercicio {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface Ejercicio {
  id: number;
  nombre: string;
  descripcion: string;
  grupoMuscular: string;
  activo: boolean;
}

export interface EjercicioPlanificado {
  ejercicioId: number;
  ejercicioNombre: string;
  dia: string;
  series: number;
  repeticiones: number;
  cargaObjetivo: number;
  unidadCarga: UnidadCarga;
  orden: number;
  nota: string;
}

export interface EjercicioPlanificadoInput {
  ejercicioId: number;
  dia?: string;
  series: number;
  repeticiones: number;
  cargaObjetivo?: number;
  unidadCarga?: UnidadCarga;
  orden: number;
  nota?: string;
}

export interface Rutina {
  id: number;
  nombre: string;
  descripcion: string;
  entrenadorId: number;
  esBase: boolean;
  activo: boolean;
  ejercicios: EjercicioPlanificado[];
}

export interface AdaptacionIndividual {
  id: number;
  rutinaBaseId: number;
  rutinaNombre: string;
  deportistaId: number;
  entrenadorId: number;
  notas: string;
  activa: boolean;
  fechaAsignacion: string;
  fechaDesasignacion: string | null;
  ejercicios: EjercicioPlanificado[];
}

export interface RegistroEjercicio {
  ejercicioId: number;
  ejercicioNombre: string;
  dia: string;
  orden: number;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  cargaObjetivoPlanificada: number | null;
  completado: boolean;
  esExtra: boolean;
  molestias: string;
}

export interface RegistroEjercicioInput {
  ejercicioId: number;
  dia?: string;
  orden?: number;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  cargaObjetivoPlanificada?: number | null;
  completado?: boolean;
  esExtra?: boolean;
  molestias?: string;
}

export interface CompletitudRutina {
  completados: number;
  total: number;
  porcentaje: number;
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
  completitud: CompletitudRutina;
  registros: RegistroEjercicio[];
}

export interface PuntoEvolucion {
  fecha: string;
  ejercicioId: number;
  ejercicioNombre: string;
  categoria: string;
  cargaMaxima: number;
  unidadCarga: UnidadCarga;
  volumenTotal: number;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
}

export interface VolumenCategoria {
  categoria: string;
  volumenTotal: number;
  cargaMaxima: number;
  seriesTotales: number;
  repeticionesTotales: number;
}

export interface EvolucionRutina {
  deportistaId: number;
  totalSesiones: number;
  rutinaVigente: {
    id: number;
    rutinaBaseId: number;
    nombre: string;
    categorias: string[];
  } | null;
  volumenPorCategoria: VolumenCategoria[];
  seriesTemporales: PuntoEvolucion[];
}

export interface HorarioTrabajo {
  id: number;
  entrenadorId: number;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  notas: string;
}

export interface ReservaTurno {
  id: number;
  horarioId: number;
  deportistaId: number;
  deportistaNombre: string;
  semanaInicio: string;
  createdAt: string;
}
