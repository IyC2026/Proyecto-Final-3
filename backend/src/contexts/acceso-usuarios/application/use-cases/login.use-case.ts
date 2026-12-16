import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { IUsuarioRepository, USUARIO_REPOSITORY } from '../../domain/usuario.domain';
import { LoginDto } from '../dto/auth.dto';
import { LoginValidator } from '../../infrastructure/validators/login.validator';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly jwtService: JwtService,
    private readonly loginValidator: LoginValidator,
  ) {}

  async execute(dto: LoginDto) {
    const usuario = await this.usuarioRepo.findByEmail(dto.email);
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }
    const ok = await bcrypt.compare(dto.password, usuario.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }
    if (!usuario.activo) {
      throw new UnauthorizedException(
        'Cuenta pausada por falta de pago. Contactá al administrador.',
      );
    }
    if (usuario.rol === 'DEPORTISTA') {
      await this.loginValidator.validarEntrenadorActivo(usuario.id!);
    }
    const payload = {
      sub: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
    };
    return {
      access_token: await this.jwtService.signAsync(payload),
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }
}
