import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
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

@Injectable()
export class CambiarPasswordDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(id: number, nuevaPassword: string, trainer: ActorContext) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    DeportistaAccesoValidator.validarAccesoEscritura(deportista, trainer.id, trainer.rol);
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
