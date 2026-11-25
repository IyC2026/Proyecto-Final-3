import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';

export class Ejercicio {
  private constructor(
    public readonly id: number | null,
    public nombre: string,
    public descripcion: string,
    public grupoMuscular: string,
  ) {}

  public static crear(params: {
    id?: number | null;
    nombre: string;
    descripcion?: string;
    grupoMuscular: string;
  }): Ejercicio {
    const nombre = params.nombre?.trim();
    const grupoMuscular = params.grupoMuscular?.trim();
    if (!nombre) {
      throw new BusinessRuleViolationException('El nombre del ejercicio es obligatorio.');
    }
    if (!grupoMuscular) {
      throw new BusinessRuleViolationException('El grupo muscular del ejercicio es obligatorio.');
    }
    return new Ejercicio(
      params.id ?? null,
      nombre,
      params.descripcion?.trim() ?? '',
      grupoMuscular,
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
          'El grupo muscular del ejercicio no puede estar vacío.',
        );
      }
      this.grupoMuscular = limpio;
    }
    if (params.descripcion !== undefined) {
      this.descripcion = params.descripcion.trim();
    }
  }
}

export interface IEjercicioRepository {
  findById(id: number): Promise<Ejercicio | null>;
  findByIds(ids: number[]): Promise<Ejercicio[]>;
  findAll(): Promise<Ejercicio[]>;
  save(ejercicio: Ejercicio): Promise<Ejercicio>;
}
export const EJERCICIO_REPOSITORY = Symbol('IEjercicioRepository');
