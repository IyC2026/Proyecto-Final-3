import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { Carga, UnidadCarga } from '../../../shared/domain/value-objects/carga.vo';
import {
  CantidadRepeticiones,
  CantidadSeries,
  FechaEntrenamiento,
} from '../../../shared/domain/value-objects/entrenamiento-parametros.vo';

export type EstadoEntrenamiento = 'EN_PROGRESO' | 'REALIZADO';

/**
 * Entidad interna al Agregado EntrenamientoRealizado (R7, R12).
 * Almacena la carga real utilizada separada de la carga objetivo planificada (R7, R13).
 */
export class RegistroEjercicio {
  private constructor(
    public readonly ejercicioId: number,
    public readonly ejercicioNombre: string,
    public readonly dia: string,
    public readonly orden: number,
    public readonly seriesRealizadas: CantidadSeries,
    public readonly repeticionesRealizadas: CantidadRepeticiones,
    public readonly cargaUtilizada: Carga,
    public readonly cargaObjetivoPlanificada: number | null,
    public readonly completado: boolean,
    public readonly esExtra: boolean,
    public readonly molestias: string,
  ) {}

  public static crear(params: {
    ejercicioId: number;
    ejercicioNombre?: string;
    dia?: string;
    orden?: number;
    seriesRealizadas: number;
    repeticionesRealizadas: number;
    cargaUtilizada: number;
    unidadCarga?: UnidadCarga;
    cargaObjetivoPlanificada?: number | null;
    completado?: boolean;
    esExtra?: boolean;
    molestias?: string;
  }): RegistroEjercicio {
    if (!params.ejercicioId || params.ejercicioId <= 0) {
      throw new BusinessRuleViolationException(
        'El registro debe corresponder a un ejercicio válido (R12).',
      );
    }
    if (
      params.cargaObjetivoPlanificada !== undefined &&
      params.cargaObjetivoPlanificada !== null &&
      params.cargaObjetivoPlanificada < 0
    ) {
      throw new BusinessRuleViolationException(
        'La carga objetivo planificada no puede ser negativa (R17).',
      );
    }
    return new RegistroEjercicio(
      params.ejercicioId,
      params.ejercicioNombre ?? '',
      params.dia?.trim() || (params.esExtra ? 'Extra' : 'Día 1'),
      params.orden ?? 1,
      CantidadSeries.crear(params.seriesRealizadas),
      CantidadRepeticiones.crear(params.repeticionesRealizadas),
      Carga.crear(params.cargaUtilizada, params.unidadCarga ?? 'kg'),
      params.cargaObjetivoPlanificada ?? null,
      params.completado ?? true,
      params.esExtra ?? false,
      params.molestias?.trim() ?? '',
    );
  }
}

/**
 * Agregado Raíz EntrenamientoRealizado (Core Domain — Seguimiento del Entrenamiento).
 * Soporta el ciclo de vida:
 * - iniciar() -> estado EN_PROGRESO (no aparece en historial: R14)
 * - finalizar() / registrar() -> estado REALIZADO (se incorpora al historial: R14)
 * Garantiza invariantes R6, R7, R11, R12, R13, R14.
 */
export class EntrenamientoRealizado {
  private constructor(
    public readonly id: number | null,
    public readonly deportistaId: number,
    public readonly entrenadorId: number,
    public readonly rutinaId: number | null,
    public readonly rutinaNombre: string | null,
    public readonly fecha: FechaEntrenamiento,
    public estado: EstadoEntrenamiento,
    public observaciones: string,
    private _registros: RegistroEjercicio[],
  ) {}

  /**
   * Comando: Registrar comienzo del entrenamiento -> Evento: Entrenamiento comenzado.
   * No entra en el historial hasta guardarse como REALIZADO (R14).
   */
  public static iniciar(params: {
    id?: number | null;
    deportistaId: number;
    entrenadorId: number;
    rutinaId?: number | null;
    rutinaNombre?: string | null;
    fecha: Date | string;
    observaciones?: string;
    registros?: RegistroEjercicio[];
  }): EntrenamientoRealizado {
    if (!params.deportistaId || params.deportistaId <= 0) {
      throw new BusinessRuleViolationException(
        'El entrenamiento debe estar asociado a un deportista existente (R11).',
      );
    }
    return new EntrenamientoRealizado(
      params.id ?? null,
      params.deportistaId,
      params.entrenadorId,
      params.rutinaId ?? null,
      params.rutinaNombre ?? null,
      FechaEntrenamiento.crear(params.fecha),
      'EN_PROGRESO',
      params.observaciones?.trim() ?? '',
      params.registros ? [...params.registros] : [],
    );
  }

  /**
   * Comando: Registrar entrenamiento realizado -> Evento: Entrenamiento registrado (R11, R12, R14).
   */
  public static registrar(params: {
    id?: number | null;
    deportistaId: number;
    entrenadorId: number;
    rutinaId?: number | null;
    rutinaNombre?: string | null;
    fecha: Date | string;
    estado?: EstadoEntrenamiento;
    observaciones?: string;
    registros: RegistroEjercicio[];
  }): EntrenamientoRealizado {
    const estado: EstadoEntrenamiento = params.estado ?? 'REALIZADO';
    if (estado === 'EN_PROGRESO') {
      return EntrenamientoRealizado.iniciar(params);
    }
    if (!params.deportistaId || params.deportistaId <= 0) {
      throw new BusinessRuleViolationException(
        'El entrenamiento debe estar asociado a un deportista existente (R11).',
      );
    }
    if (!params.registros || params.registros.length === 0) {
      throw new BusinessRuleViolationException(
        'Un entrenamiento realizado debe contener al menos un registro de ejercicio (R12).',
      );
    }
    return new EntrenamientoRealizado(
      params.id ?? null,
      params.deportistaId,
      params.entrenadorId,
      params.rutinaId ?? null,
      params.rutinaNombre ?? null,
      FechaEntrenamiento.crear(params.fecha),
      'REALIZADO',
      params.observaciones?.trim() ?? '',
      [...params.registros],
    );
  }

  public get registros(): readonly RegistroEjercicio[] {
    return this._registros;
  }

  public finalizar(observaciones: string, registros: RegistroEjercicio[]): void {
    if (!registros || registros.length === 0) {
      throw new BusinessRuleViolationException(
        'Para finalizar un entrenamiento se debe registrar al menos un ejercicio realizado (R12, R14).',
      );
    }
    this.estado = 'REALIZADO';
    this.observaciones = observaciones?.trim() ?? '';
    this._registros = [...registros];
  }

  public actualizarRegistros(observaciones: string, registros: RegistroEjercicio[]): void {
    if (this.estado === 'REALIZADO' && (!registros || registros.length === 0)) {
      throw new BusinessRuleViolationException(
        'El entrenamiento realizado debe contener al menos un registro de ejercicio (R12).',
      );
    }
    this.observaciones = observaciones?.trim() ?? '';
    this._registros = [...registros];
  }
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

export interface IEntrenamientoRepository {
  findById(id: number): Promise<EntrenamientoRealizado | null>;
  findHistorialByDeportistaId(deportistaId: number): Promise<EntrenamientoRealizado[]>;
  findEnProgresoByDeportistaId(deportistaId: number): Promise<EntrenamientoRealizado[]>;
  save(entrenamiento: EntrenamientoRealizado): Promise<EntrenamientoRealizado>;
}
export const ENTRENAMIENTO_REPOSITORY = Symbol('IEntrenamientoRepository');
