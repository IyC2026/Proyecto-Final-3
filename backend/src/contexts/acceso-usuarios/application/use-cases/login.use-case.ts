import { Inject, Injectable, Optional, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/usuario.domain';
import { LoginDto } from '../dto/auth.dto';

// TODO: la consulta con DataSource para verificar el entrenador activo del deportista
// debería moverse a infrastructure/validators/usuario.validator.ts o resolverse
// vía un puerto del contexto gestion-deportistas. Pendiente de refactor.
@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly jwtService: JwtService,
    @Optional()
    private readonly dataSource?: DataSource,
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
    if (usuario.rol === 'DEPORTISTA' && this.dataSource?.isInitialized) {
      const rows = await this.dataSource.query(
        `SELECT u.activo AS entrenador_activo
         FROM deportistas d
         INNER JOIN usuarios u ON u.id = d.entrenador_id
         WHERE d.usuario_id = ?
         LIMIT 1`,
        [usuario.id],
      );
      if (rows.length > 0 && !rows[0].entrenador_activo) {
        throw new UnauthorizedException(
          'El servicio del entrenador se encuentra pausado por falta de pago. Contactá al administrador.',
        );
      }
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
