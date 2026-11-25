import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';

export type RolUsuario = 'PERSONAL_TRAINER' | 'DEPORTISTA' | 'ADMIN';
const ROLES_VALIDOS: readonly RolUsuario[] = ['PERSONAL_TRAINER', 'DEPORTISTA', 'ADMIN'];

export class Usuario {
  private constructor(
    public readonly id: number | null,
    public readonly nombre: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly rol: RolUsuario,
    public readonly activo: boolean,
  ) {}

  public static crear(params: {
    id?: number | null;
    nombre: string;
    email: string;
    passwordHash: string;
    rol: RolUsuario;
    activo?: boolean;
  }): Usuario {
    const nombre = params.nombre?.trim();
    const email = params.email?.trim().toLowerCase();
    if (!nombre) {
      throw new BusinessRuleViolationException('El nombre del usuario es obligatorio.');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BusinessRuleViolationException('El email del usuario no es válido.');
    }
    if (!ROLES_VALIDOS.includes(params.rol)) {
      throw new BusinessRuleViolationException(`Rol de usuario inválido: ${String(params.rol)}.`);
    }
    return new Usuario(
      params.id ?? null,
      nombre,
      email,
      params.passwordHash,
      params.rol,
      params.activo ?? true,
    );
  }
}

export interface IUsuarioRepository {
  findByEmail(email: string): Promise<Usuario | null>;
  findById(id: number): Promise<Usuario | null>;
  save(usuario: Usuario): Promise<Usuario>;
  findAll(): Promise<Usuario[]>;
}
export const USUARIO_REPOSITORY = Symbol('IUsuarioRepository');
