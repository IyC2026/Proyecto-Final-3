import { ForbiddenDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { RolUsuario } from '../../../../shared/domain/rol-usuario';

/**
 * Domain Validator: encapsula las reglas de acceso sobre una Rutina o AdaptacionIndividual.
 * No consulta la DB, opera solo sobre objetos de dominio ya cargados.
 */
export class RutinaAccesoValidator {
  static validarAccesoEscritura(
    recurso: { entrenadorId: number },
    actorId: number,
    actorRol: RolUsuario,
    mensaje = 'No tiene permisos sobre esta rutina.',
  ): void {
    if (actorRol === 'ADMIN') return;
    if (recurso.entrenadorId === actorId) return;
    throw new ForbiddenDomainException(mensaje);
  }
}
