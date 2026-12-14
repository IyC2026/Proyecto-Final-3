import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../domain/rutina.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { RutinaMapper } from '../mappers/rutina.mapper';

@Injectable()
export class ReasignarAdaptacionUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
  ) {}

  async execute(adaptacionId: number, actor: ActorContext) {
    const adaptacion = await this.rutinaRepo.findAdaptacionById(adaptacionId);
    if (!adaptacion) {
      throw new EntityNotFoundDomainException('La asignación de rutina no existe.');
    }
    if (adaptacion.entrenadorId !== actor.id && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo el entrenador responsable puede reasociar esta rutina (R2).',
      );
    }

    const activasPrevias = await this.rutinaRepo.findAdaptacionesByDeportistaId(
      adaptacion.deportistaId,
      false,
    );
    for (const previa of activasPrevias) {
      if (previa.id !== adaptacion.id) {
        previa.desasignar();
        await this.rutinaRepo.saveAdaptacion(previa);
      }
    }

    adaptacion.reasignar();
    const guardada = await this.rutinaRepo.saveAdaptacion(adaptacion);
    return RutinaMapper.adaptacionToDto(guardada);
  }
}
