import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { Carga, UnidadCarga } from '../../../shared/domain/value-objects/carga.vo';
import {
  CantidadRepeticiones,
  CantidadSeries,
} from '../../../shared/domain/value-objects/entrenamiento-parametros.vo';

function validarOrdenUnico(ejercicios: EjercicioPlanificado[]): void {
  const ordenes = new Set<number>();
  for (const e of ejercicios) {
    if (ordenes.has(e.orden)) {
      throw new BusinessRuleViolationException(
        `La posición u orden ${e.orden} está repetida en la rutina (R19).`,
      );
    }
    ordenes.add(e.orden);
  }
}

/**
 * Entidad interna al Agregado Rutina (R4, R5, R6, R17, R19).
 */
export class EjercicioPlanificado {
  private constructor(
    public readonly ejercicioId: number,
    public readonly ejercicioNombre: string,
    public readonly series: CantidadSeries,
    public readonly repeticiones: CantidadRepeticiones,
    public readonly cargaObjetivo: Carga,
    public readonly orden: number,
  ) {}

  public static crear(params: {
    ejercicioId: number;
    ejercicioNombre?: string;
    series: number;
    repeticiones: number;
    cargaObjetivo: number;
    unidadCarga?: UnidadCarga;
    orden: number;
  }): EjercicioPlanificado {
    if (!params.ejercicioId || params.ejercicioId <= 0) {
      throw new BusinessRuleViolationException(
        'Cada ejercicio planificado debe referenciar un ejercicio válido del catálogo (R5).',
      );
    }
    if (!Number.isInteger(params.orden) || params.orden <= 0) {
      throw new BusinessRuleViolationException(
        'Cada ejercicio planificado debe tener una posición u orden entero positivo (R19).',
      );
    }
    return new EjercicioPlanificado(
      params.ejercicioId,
      params.ejercicioNombre ?? '',
      CantidadSeries.crear(params.series),
      CantidadRepeticiones.crear(params.repeticiones),
      Carga.crear(params.cargaObjetivo, params.unidadCarga ?? 'kg'),
      params.orden,
    );
  }
}

/**
 * Agregado Raíz Rutina (Core Domain — Planificación de Rutinas).
 * Garantiza invariantes R4, R6, R8, R17, R19.
 */
export class Rutina {
  private constructor(
    public readonly id: number | null,
    public nombre: string,
    public descripcion: string,
    public readonly entrenadorId: number,
    public readonly esBase: boolean,
    private _ejercicios: EjercicioPlanificado[],
  ) {}

  public static crear(params: {
    id?: number | null;
    nombre: string;
    descripcion?: string;
    entrenadorId: number;
    esBase?: boolean;
    ejercicios: EjercicioPlanificado[];
  }): Rutina {
    const nombre = params.nombre?.trim();
    if (!nombre) {
      throw new BusinessRuleViolationException('La rutina debe tener un nombre (R4).');
    }
    if (!params.ejercicios || params.ejercicios.length === 0) {
      throw new BusinessRuleViolationException(
        'La rutina debe contener al menos un ejercicio (R4).',
      );
    }
    validarOrdenUnico(params.ejercicios);
    const ordenados = [...params.ejercicios].sort((a, b) => a.orden - b.orden);
    return new Rutina(
      params.id ?? null,
      nombre,
      params.descripcion?.trim() ?? '',
      params.entrenadorId,
      params.esBase ?? true,
      ordenados,
    );
  }

  public get ejercicios(): readonly EjercicioPlanificado[] {
    return this._ejercicios;
  }

  public actualizar(nombre: string, descripcion: string, ejercicios: EjercicioPlanificado[]): void {
    const limpio = nombre?.trim();
    if (!limpio) {
      throw new BusinessRuleViolationException('La rutina debe tener un nombre (R4).');
    }
    if (!ejercicios || ejercicios.length === 0) {
      throw new BusinessRuleViolationException(
        'La rutina debe contener al menos un ejercicio (R4).',
      );
    }
    validarOrdenUnico(ejercicios);
    this.nombre = limpio;
    this.descripcion = descripcion?.trim() ?? '';
    this._ejercicios = [...ejercicios].sort((a, b) => a.orden - b.orden);
  }

  /**
   * Crea una adaptación individual independiente para un deportista sin mutar la rutina base (R8, R9, R10).
   */
  public adaptarParaDeportista(
    deportistaId: number,
    ejerciciosAdaptados?: EjercicioPlanificado[],
    notas?: string,
  ): AdaptacionIndividual {
    if (!this.id) {
      throw new BusinessRuleViolationException(
        'La rutina base debe existir antes de poder adaptarse (R9).',
      );
    }
    const lista =
      ejerciciosAdaptados && ejerciciosAdaptados.length > 0
        ? ejerciciosAdaptados
        : this._ejercicios.map((e) =>
            EjercicioPlanificado.crear({
              ejercicioId: e.ejercicioId,
              ejercicioNombre: e.ejercicioNombre,
              series: e.series.valor,
              repeticiones: e.repeticiones.valor,
              cargaObjetivo: e.cargaObjetivo.valor,
              unidadCarga: e.cargaObjetivo.unidad,
              orden: e.orden,
            }),
          );

    return AdaptacionIndividual.crear({
      rutinaBaseId: this.id,
      rutinaNombre: this.nombre,
      deportistaId,
      entrenadorId: this.entrenadorId,
      notas: notas ?? '',
      ejercicios: lista,
    });
  }
}

/**
 * Entidad AdaptacionIndividual (R8, R9, R10).
 * Posee su propia copia de ejercicios planificados para aislar cambios por deportista.
 */
export class AdaptacionIndividual {
  private constructor(
    public readonly id: number | null,
    public readonly rutinaBaseId: number,
    public readonly rutinaNombre: string,
    public readonly deportistaId: number,
    public readonly entrenadorId: number,
    public notas: string,
    private _ejercicios: EjercicioPlanificado[],
  ) {}

  public static crear(params: {
    id?: number | null;
    rutinaBaseId: number;
    rutinaNombre: string;
    deportistaId: number;
    entrenadorId: number;
    notas?: string;
    ejercicios: EjercicioPlanificado[];
  }): AdaptacionIndividual {
    if (!params.rutinaBaseId || !params.deportistaId) {
      throw new BusinessRuleViolationException(
        'Cada adaptación individual debe asociarse a una rutina base y a un deportista existentes (R9).',
      );
    }
    if (!params.ejercicios || params.ejercicios.length === 0) {
      throw new BusinessRuleViolationException(
        'La rutina adaptada debe contener al menos un ejercicio (R4).',
      );
    }
    validarOrdenUnico(params.ejercicios);
    return new AdaptacionIndividual(
      params.id ?? null,
      params.rutinaBaseId,
      params.rutinaNombre,
      params.deportistaId,
      params.entrenadorId,
      params.notas?.trim() ?? '',
      [...params.ejercicios].sort((a, b) => a.orden - b.orden),
    );
  }

  public get ejercicios(): readonly EjercicioPlanificado[] {
    return this._ejercicios;
  }

  public actualizar(ejercicios: EjercicioPlanificado[], notas?: string): void {
    if (!ejercicios || ejercicios.length === 0) {
      throw new BusinessRuleViolationException(
        'La rutina adaptada debe contener al menos un ejercicio (R4).',
      );
    }
    validarOrdenUnico(ejercicios);
    if (notas !== undefined) {
      this.notas = notas.trim();
    }
    this._ejercicios = [...ejercicios].sort((a, b) => a.orden - b.orden);
  }
}

export interface IRutinaRepository {
  findById(id: number): Promise<Rutina | null>;
  findByEntrenadorId(entrenadorId: number): Promise<Rutina[]>;
  findAll(): Promise<Rutina[]>;
  save(rutina: Rutina): Promise<Rutina>;
  findAdaptacionById(id: number): Promise<AdaptacionIndividual | null>;
  saveAdaptacion(adaptacion: AdaptacionIndividual): Promise<AdaptacionIndividual>;
  findAdaptacionesByDeportistaId(deportistaId: number): Promise<AdaptacionIndividual[]>;
}
export const RUTINA_REPOSITORY = Symbol('IRutinaRepository');
