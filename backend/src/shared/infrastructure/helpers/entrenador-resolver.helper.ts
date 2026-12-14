import { RolUsuario } from '../../domain/rol-usuario';
import { IUsuarioRepository } from '../../../contexts/acceso-usuarios/domain/usuario.domain';

/**
 * Helper compartido: resuelve el entrenadorId efectivo según el rol del actor.
 * - PERSONAL_TRAINER: usa su propio id.
 * - ADMIN: usa el primer entrenador disponible, o su propio id si no hay ninguno.
 */
export class EntrenadorResolverHelper {
  static async resolverEntrenadorId(
    actorId: number,
    actorRol: RolUsuario,
    usuarioRepo: IUsuarioRepository,
  ): Promise<number> {
    if (actorRol === 'ADMIN') {
      const entrenadores = await usuarioRepo.findByRol('PERSONAL_TRAINER');
      return entrenadores[0]?.id ?? actorId;
    }
    return actorId;
  }
}
