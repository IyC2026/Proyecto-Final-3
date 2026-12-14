import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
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

@Injectable()
export class CambiarPasswordDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(id: number, nuevaPassword: string, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Un personal trainer solo puede gestionar a sus propios deportistas (R2).',
      );
    }
    const usuario = await this.usuarioRepo.findById(deportista.usuarioId);
    if (!usuario) {
      throw new EntityNotFoundDomainException('Usuario asociado al deportista no encontrado.');
    }
    const hash = await bcrypt.hash(nuevaPassword, 10);
    usuario.cambiarPassword(hash);
    await this.usuarioRepo.save(usuario);
    return { updated: true };
  }
}
