import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  DEPORTISTA_REPOSITORY,
  Deportista,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import { ActorContext } from '../../../../shared/application/actor-context';

@Injectable()
export class DeportistaEntrenamientoValidator {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async validarActivoParaEntrenamiento(
    deportistaId: number,
    actor: ActorContext,
  ): Promise<Deportista> {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe (R11).');
    }
    if (!deportista.perteneceAEntrenador(actor.id) && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo el entrenador responsable puede iniciar o registrar sesiones de este deportista (R2, R18).',
      );
    }
    if (!deportista.activo) {
      throw new BusinessRuleViolationException(
        'No se puede registrar una nueva sesión para un deportista desvinculado.',
      );
    }
    return deportista;
  }
}
