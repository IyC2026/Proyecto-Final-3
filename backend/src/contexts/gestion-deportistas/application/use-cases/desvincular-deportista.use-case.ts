import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../../acceso-usuarios/domain/usuario.domain';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../domain/deportista.domain';
import { DeportistaMapper } from '../mappers/deportista.mapper';

@Injectable()
export class DesvincularDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(id: number, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Un personal trainer solo puede desvincular a sus propios deportistas (R2).',
      );
    }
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
