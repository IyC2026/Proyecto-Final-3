import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../domain/rutina.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { RutinaMapper } from '../mappers/rutina.mapper';

@Injectable()
export class RutinaQueryService {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async listarPorEntrenador(actor: ActorContext, incluirInactivas = false) {
    const rutinas =
      actor.rol === 'ADMIN'
        ? await this.rutinaRepo.findAll(incluirInactivas)
        : await this.rutinaRepo.findByEntrenadorId(actor.id, incluirInactivas);
    return rutinas.map(RutinaMapper.toDto);
  }

  async listarPorDeportista(
    deportistaId: number,
    actor: ActorContext,
    incluirInactivas = false,
  ) {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (
      actor.rol !== 'ADMIN' &&
      !(actor.rol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actor.id)) &&
      !(actor.rol === 'DEPORTISTA' && deportista.usuarioId === actor.id)
    ) {
      throw new ForbiddenDomainException(
        'No tiene permisos para consultar las rutinas de este deportista (R2, R3).',
      );
    }

    const adaptaciones = await this.rutinaRepo.findAdaptacionesByDeportistaId(
      deportistaId,
      incluirInactivas,
    );
    return adaptaciones.map(RutinaMapper.adaptacionToDto);
  }
}
