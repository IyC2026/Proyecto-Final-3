import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../../domain/usuario.domain';
import { RegisterDto } from '../dto/auth.dto';
import { UsuarioMapper } from '../mappers/usuario.mapper';
import { UsuarioValidator } from '../../infrastructure/validators/usuario.validator';

@Injectable()
export class RegistrarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly validator: UsuarioValidator,
  ) {}

  async execute(dto: RegisterDto) {
    await this.validator.validarEmailUnico(dto.email);
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const usuario = Usuario.crear({
      nombre: dto.nombre,
      email: dto.email,
      passwordHash,
      rol: dto.rol,
    });
    const guardado = await this.usuarioRepo.save(usuario);
    return UsuarioMapper.toDto(guardado);
  }
}
