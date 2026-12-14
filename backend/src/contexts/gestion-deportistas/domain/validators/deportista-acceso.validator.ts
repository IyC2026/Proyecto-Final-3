import { ForbiddenDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Deportista } from '../deportista.domain';

/**
 * Domain Validator: encapsula las reglas de acceso sobre un Deportista.
 * No consulta la DB, opera solo sobre objetos de dominio ya cargados.
 */
export class DeportistaAccesoValidator {
  static validarAccesoLectura(deportista: Deportista, actor: AuthUser): void {
    if (actor.rol === 'ADMIN') return;
    if (actor.rol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actor.id)) return;
    if (actor.rol === 'DEPORTISTA' && deportista.usuarioId === actor.id) return;
    throw new ForbiddenDomainException(
      'No tiene permisos para acceder a este deportista (R2, R3).',
    );
  }

  static validarAccesoEscritura(deportista: Deportista, actor: AuthUser): void {
    if (actor.rol === 'ADMIN') return;
    if (deportista.perteneceAEntrenador(actor.id)) return;
    throw new ForbiddenDomainException(
      'Un personal trainer solo puede gestionar a sus propios deportistas (R2).',
    );
  }
}
