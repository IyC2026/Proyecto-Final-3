import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/usuario.domain';
import { UsuarioMapper } from '../mappers/usuario.mapper';

@Injectable()
export class PausarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(id: number, actor: AuthUser) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new EntityNotFoundDomainException('El usuario no existe.');
    }
    if (usuario.id === actor.id) {
      throw new BusinessRuleViolationException('No podés pausar tu propia cuenta.');
    }
    usuario.pausar();
    const guardado = await this.usuarioRepo.save(usuario);
    return UsuarioMapper.toDto(guardado);
  }
}
