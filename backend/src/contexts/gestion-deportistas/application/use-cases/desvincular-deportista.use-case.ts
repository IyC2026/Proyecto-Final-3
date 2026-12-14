import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { ActorContext } from '../../../../shared/application/actor-context';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../../acceso-usuarios/domain/usuario.domain';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../domain/deportista.domain';
import { DeportistaAccesoValidator } from '../../domain/validators/deportista-acceso.validator';
import { DeportistaMapper } from '../mappers/deportista.mapper';

@Injectable()
export class DesvincularDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(id: number, trainer: ActorContext) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    DeportistaAccesoValidator.validarAccesoEscritura(deportista, trainer.id, trainer.rol);
    deportista.desvincular();
    const guardado = await this.deportistaRepo.save(deportista);
    const usuario = await this.usuarioRepo.findById(deportista.usuarioId);
    if (usuario) {
      usuario.pausar();
      await this.usuarioRepo.save(usuario);
    }
    return DeportistaMapper.toDto(guardado);
  }
}
