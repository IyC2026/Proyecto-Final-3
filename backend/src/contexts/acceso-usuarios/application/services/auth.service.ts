import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConflictDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../../domain/usuario.domain';
import { LoginDto, RegisterDto } from '../dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existente = await this.usuarioRepo.findByEmail(dto.email);
    if (existente) {
      throw new ConflictDomainException('Ya existe un usuario registrado con ese email.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const usuario = Usuario.crear({
      nombre: dto.nombre,
      email: dto.email,
      passwordHash,
      rol: dto.rol,
    });
    const guardado = await this.usuarioRepo.save(usuario);
    return {
      id: guardado.id,
      nombre: guardado.nombre,
      email: guardado.email,
      rol: guardado.rol,
    };
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuarioRepo.findByEmail(dto.email);
    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }
    const ok = await bcrypt.compare(dto.password, usuario.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Credenciales inválidas.');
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

  async listarUsuarios() {
    const usuarios = await this.usuarioRepo.findAll();
    return usuarios.map((u) => ({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      activo: u.activo,
    }));
  }
}
