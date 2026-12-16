import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  DEPORTISTA_REPOSITORY,
  Deportista,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import { DeportistaAccesoValidator } from '../../../gestion-deportistas/domain/validators/deportista-acceso.validator';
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
    DeportistaAccesoValidator.validarAccesoEscritura(deportista, actor.id, actor.rol);
    if (!deportista.activo) {
      throw new BusinessRuleViolationException(
        'No se puede registrar una nueva sesión para un deportista desvinculado.',
      );
    }
    return deportista;
  }
}
