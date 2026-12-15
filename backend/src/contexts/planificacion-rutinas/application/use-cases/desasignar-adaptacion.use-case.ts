import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../domain/rutina.domain';
import { RutinaAccesoValidator } from '../../domain/validators/rutina-acceso.validator';
import { ActorContext } from '../../../../shared/application/actor-context';
import { RutinaMapper } from '../mappers/rutina.mapper';

@Injectable()
export class DesasignarAdaptacionUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
  ) {}

  async execute(adaptacionId: number, actor: ActorContext) {
    const adaptacion = await this.rutinaRepo.findAdaptacionById(adaptacionId);
    if (!adaptacion) {
      throw new EntityNotFoundDomainException('La asignación de rutina no existe.');
    }
    RutinaAccesoValidator.validarAccesoEscritura(
      adaptacion,
      actor.id,
      actor.rol,
      'Solo el entrenador responsable puede desasociar esta rutina (R2).',
    );

    adaptacion.desasignar();
    const guardada = await this.rutinaRepo.saveAdaptacion(adaptacion);
    return RutinaMapper.adaptacionToDto(guardada);
  }
}
