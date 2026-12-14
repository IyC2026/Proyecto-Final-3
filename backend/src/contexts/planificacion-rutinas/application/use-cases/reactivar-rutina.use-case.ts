import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../domain/rutina.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { RutinaMapper } from '../mappers/rutina.mapper';

@Injectable()
export class ReactivarRutinaUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
  ) {}

  async execute(id: number, actor: ActorContext) {
    const rutina = await this.rutinaRepo.findById(id);
    if (!rutina) {
      throw new EntityNotFoundDomainException('La rutina no existe.');
    }
    if (rutina.entrenadorId !== actor.id && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No puede reactivar rutinas de otro entrenador.');
    }

    rutina.reactivar();
    const guardada = await this.rutinaRepo.save(rutina);
    return RutinaMapper.toDto(guardada);
  }
}
