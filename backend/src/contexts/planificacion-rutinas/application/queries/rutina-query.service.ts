import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import { DeportistaAccesoValidator } from '../../../gestion-deportistas/domain/validators/deportista-acceso.validator';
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
    DeportistaAccesoValidator.validarAccesoLectura(deportista, actor.id, actor.rol);

    const adaptaciones = await this.rutinaRepo.findAdaptacionesByDeportistaId(
      deportistaId,
      incluirInactivas,
    );
    return adaptaciones.map(RutinaMapper.adaptacionToDto);
  }
}
