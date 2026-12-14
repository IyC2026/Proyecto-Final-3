import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../domain/rutina.domain';
import { RutinaActor } from '../actor';
import { RutinaMapper } from '../mappers/rutina.mapper';

@Injectable()
export class EliminarRutinaUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
  ) {}

  async execute(id: number, actor: RutinaActor) {
    const rutina = await this.rutinaRepo.findById(id);
    if (!rutina) {
      throw new EntityNotFoundDomainException('La rutina no existe.');
    }
    if (rutina.entrenadorId !== actor.id && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No puede eliminar rutinas de otro entrenador.');
    }

    rutina.desactivar();
    const guardada = await this.rutinaRepo.save(rutina);
    return RutinaMapper.toDto(guardada);
  }
}
