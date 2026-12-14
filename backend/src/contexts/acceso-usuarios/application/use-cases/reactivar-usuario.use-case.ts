import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/usuario.domain';
import { UsuarioMapper } from '../mappers/usuario.mapper';

@Injectable()
export class ReactivarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(id: number) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new EntityNotFoundDomainException('El usuario no existe.');
    }
    usuario.reactivar();
    const guardado = await this.usuarioRepo.save(usuario);
    return UsuarioMapper.toDto(guardado);
  }
}
