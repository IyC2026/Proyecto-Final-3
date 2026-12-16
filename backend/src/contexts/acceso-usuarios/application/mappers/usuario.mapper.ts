import { Usuario } from '../../domain/usuario.domain';

export class UsuarioMapper {
  static toDto(u: Usuario) {
    return {
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      activo: u.activo,
    };
  }
}
