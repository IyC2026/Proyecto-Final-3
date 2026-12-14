import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { ActorContext } from '../../../../shared/application/actor-context';
import {
  DEPORTISTA_REPOSITORY,
  Deportista,
  IDeportistaRepository,
} from '../../domain/deportista.domain';
import { DeportistaMapper } from '../mappers/deportista.mapper';
import { DeportistaAccesoValidator } from '../../domain/validators/deportista-acceso.validator';

@Injectable()
export class DeportistaQueryService {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async listarPorEntrenador(actor: ActorContext, incluirInactivos = false) {
    const lista =
      actor.rol === 'ADMIN'
        ? await this.deportistaRepo.findAll(incluirInactivos)
        : await this.deportistaRepo.findByEntrenadorId(actor.id, incluirInactivos);
    return lista.map(DeportistaMapper.toDto);
  }

  async obtenerMiPerfil(user: ActorContext) {
    const found = await this.deportistaRepo.findByUsuarioId(user.id);
    if (!found) {
      throw new EntityNotFoundDomainException('No se encontró el perfil de deportista.');
    }
    return DeportistaMapper.toDto(found);
  }

  async obtenerPorId(id: number, actor: ActorContext) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    DeportistaAccesoValidator.validarAccesoLectura(deportista, actor.id, actor.rol);
    return DeportistaMapper.toDto(deportista);
  }
}
