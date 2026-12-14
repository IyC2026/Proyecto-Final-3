import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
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

  async listarPorEntrenador(actor: AuthUser, incluirInactivos = false) {
    const lista =
      actor.rol === 'ADMIN'
        ? await this.deportistaRepo.findAll(incluirInactivos)
        : await this.deportistaRepo.findByEntrenadorId(actor.id, incluirInactivos);
    return lista.map(DeportistaMapper.toDto);
  }

  async obtenerMiPerfil(user: AuthUser) {
    const found = await this.deportistaRepo.findByUsuarioId(user.id);
    if (!found) {
      throw new EntityNotFoundDomainException('No se encontró el perfil de deportista.');
    }
    return DeportistaMapper.toDto(found);
  }

  async obtenerPorId(id: number, actor: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    DeportistaAccesoValidator.validarAccesoLectura(deportista, actor);
    return DeportistaMapper.toDto(deportista);
  }
}
