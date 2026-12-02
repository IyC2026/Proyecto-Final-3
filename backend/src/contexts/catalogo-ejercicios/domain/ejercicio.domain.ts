import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';

/**
 * Entidad CategoriaEjercicio — permite gestionar categorías/grupos musculares
 * seleccionables desde desplegable, con soporte para soft delete.
 */
export class CategoriaEjercicio {
  private constructor(
    public readonly id: number | null,
    public readonly nombre: string,
    public activo: boolean,
  ) { }

  public static crear(params: {
    id?: number | null;
    nombre: string;
    activo?: boolean;
  }): CategoriaEjercicio {
    const limpio = params.nombre?.trim().replace(/\s+/g, ' ');
    if (!limpio) {
      throw new BusinessRuleViolationException('El nombre de la categoría es obligatorio.');
    }
    if (limpio.length > 80) {
      throw new BusinessRuleViolationException(
        'El nombre de la categoría no puede superar los 80 caracteres.',
      );
    }
    return new CategoriaEjercicio(params.id ?? null, limpio, params.activo ?? true);
  }

  public desactivar(): void {
    this.activo = false;
  }

  public reactivar(): void {
    this.activo = true;
  }
}

export interface ICategoriaEjercicioRepository {
  findAll(incluirInactivas?: boolean): Promise<CategoriaEjercicio[]>;
  findById(id: number): Promise<CategoriaEjercicio | null>;
  findByNombre(nombre: string): Promise<CategoriaEjercicio | null>;
  save(categoria: CategoriaEjercicio): Promise<CategoriaEjercicio>;
}
export const CATEGORIA_EJERCICIO_REPOSITORY = Symbol('ICategoriaEjercicioRepository');

export class Ejercicio {
  private constructor(
    public readonly id: number | null,
    public nombre: string,
    public descripcion: string,
    public grupoMuscular: string,
    public activo: boolean,
  ) { }

  public static crear(params: {
    id?: number | null;
    nombre: string;
    descripcion?: string;
    grupoMuscular: string;
    activo?: boolean;
  }): Ejercicio {
    const nombre = params.nombre?.trim();
    const grupoMuscular = params.grupoMuscular?.trim();
    if (!nombre) {
      throw new BusinessRuleViolationException('El nombre del ejercicio es obligatorio.');
    }
    if (!grupoMuscular) {
      throw new BusinessRuleViolationException('La categoría / grupo muscular es obligatoria.');
    }
    return new Ejercicio(
      params.id ?? null,
      nombre,
      params.descripcion?.trim() ?? '',
      grupoMuscular,
      params.activo ?? true,
    );
  }

  public actualizar(params: {
    nombre?: string;
    descripcion?: string;
    grupoMuscular?: string;
  }): void {
    if (params.nombre !== undefined) {
      const limpio = params.nombre.trim();
      if (!limpio) {
        throw new BusinessRuleViolationException('El nombre del ejercicio no puede estar vacío.');
      }
      this.nombre = limpio;
    }
    if (params.grupoMuscular !== undefined) {
      const limpio = params.grupoMuscular.trim();
      if (!limpio) {
        throw new BusinessRuleViolationException(
          'La categoría / grupo muscular del ejercicio no puede estar vacía.',
        );
      }
      this.grupoMuscular = limpio;
    }
    if (params.descripcion !== undefined) {
      this.descripcion = params.descripcion.trim();
    }
  }

  public desactivar(): void {
    this.activo = false;
  }

  public reactivar(): void {
    this.activo = true;
  }
}

export interface IEjercicioRepository {
  findById(id: number): Promise<Ejercicio | null>;
  findByIds(ids: number[]): Promise<Ejercicio[]>;
  findAll(incluirInactivos?: boolean): Promise<Ejercicio[]>;
  save(ejercicio: Ejercicio): Promise<Ejercicio>;
}
export const EJERCICIO_REPOSITORY = Symbol('IEjercicioRepository');
