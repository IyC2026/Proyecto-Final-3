import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/usuario.domain';
import { UpdateUsuarioAdminDto } from '../dto/auth.dto';
import { UsuarioMapper } from '../mappers/usuario.mapper';
import { UsuarioValidator } from '../../infrastructure/validators/usuario.validator';

@Injectable()
export class ActualizarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly validator: UsuarioValidator,
  ) {}

  async execute(id: number, dto: UpdateUsuarioAdminDto) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new EntityNotFoundDomainException('El usuario no existe.');
    }
    if (dto.email) {
      await this.validator.validarEmailUnico(dto.email, usuario.id!);
    }
    usuario.actualizarDatos(dto.nombre, dto.email);
    if (dto.password) {
      const hash = await bcrypt.hash(dto.password, 10);
      usuario.cambiarPassword(hash);
    }
    const guardado = await this.usuarioRepo.save(usuario);
    return UsuarioMapper.toDto(guardado);
  }
}
