import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';

/**
 * Entidad Deportista (Alumno) — Reglas R1, R2, R16.
 * Cada deportista debe estar asociado a un entrenador personal responsable (R1).
 * Al desvincularse pasa a inactivo sin eliminar su historial (R16).
 */
export class Deportista {
  private constructor(
    public readonly id: number | null,
    public readonly usuarioId: number,
    public readonly entrenadorId: number,
    public nombre: string,
    public email: string,
    public objetivo: string,
    public activo: boolean,
  ) {}

  public static crear(params: {
    id?: number | null;
    usuarioId: number;
    entrenadorId: number;
    nombre: string;
    email: string;
    objetivo?: string;
    activo?: boolean;
  }): Deportista {
    const nombre = params.nombre?.trim();
    const email = params.email?.trim().toLowerCase();
    if (!nombre) {
      throw new BusinessRuleViolationException('El nombre del deportista es obligatorio.');
    }
    if (!email || !email.includes('@')) {
      throw new BusinessRuleViolationException('El email del deportista no es válido.');
    }
    if (!params.entrenadorId || params.entrenadorId <= 0) {
      throw new BusinessRuleViolationException(
        'Cada deportista debe estar asociado a un entrenador personal responsable (R1).',
      );
    }
    return new Deportista(
      params.id ?? null,
      params.usuarioId,
      params.entrenadorId,
      nombre,
      email,
      params.objetivo?.trim() || 'General',
      params.activo ?? true,
    );
  }

  public actualizarDatos(nombre?: string, objetivo?: string): void {
    if (nombre !== undefined) {
      const limpio = nombre.trim();
      if (!limpio) {
        throw new BusinessRuleViolationException('El nombre del deportista no puede estar vacío.');
      }
      this.nombre = limpio;
    }
    if (objetivo !== undefined) {
      this.objetivo = objetivo.trim() || 'General';
    }
  }

  public desvincular(): void {
    this.activo = false;
  }

  public reactivar(): void {
    this.activo = true;
  }

  public perteneceAEntrenador(entrenadorId: number): boolean {
    return this.entrenadorId === entrenadorId;
  }
}

export interface IDeportistaRepository {
  findById(id: number): Promise<Deportista | null>;
  findByUsuarioId(usuarioId: number): Promise<Deportista | null>;
  findByEntrenadorId(entrenadorId: number, incluirInactivos?: boolean): Promise<Deportista[]>;
  findAll(incluirInactivos?: boolean): Promise<Deportista[]>;
  save(deportista: Deportista): Promise<Deportista>;
}
export const DEPORTISTA_REPOSITORY = Symbol('IDeportistaRepository');
