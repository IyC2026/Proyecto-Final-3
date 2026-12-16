import { ForbiddenDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { RolUsuario } from '../../../../shared/domain/rol-usuario';
import { Deportista } from '../deportista.domain';

/**
 * Domain Validator: encapsula las reglas de acceso sobre un Deportista.
 * No consulta la DB, opera solo sobre objetos de dominio ya cargados.
 */
export class DeportistaAccesoValidator {
  static validarAccesoLectura(deportista: Deportista, actorId: number, actorRol: RolUsuario): void {
    if (actorRol === 'ADMIN') return;
    if (actorRol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actorId)) return;
    if (actorRol === 'DEPORTISTA' && deportista.usuarioId === actorId) return;
    throw new ForbiddenDomainException(
      'No tiene permisos para acceder a este deportista (R2, R3).',
    );
  }

  static validarAccesoEscritura(deportista: Deportista, actorId: number, actorRol: RolUsuario): void {
    if (actorRol === 'ADMIN') return;
    if (deportista.perteneceAEntrenador(actorId)) return;
    throw new ForbiddenDomainException(
      'Un personal trainer solo puede gestionar a sus propios deportistas (R2).',
    );
  }
}
