import { Inject, Injectable, Optional, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import {
  BusinessRuleViolationException,
  ConflictDomainException,
  EntityNotFoundDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../../domain/usuario.domain';
import { LoginDto, RegisterDto, UpdateUsuarioAdminDto } from '../dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly jwtService: JwtService,
    @Optional()
    private readonly dataSource?: DataSource,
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

  async listarEntrenadores() {
    const entrenadores = await this.usuarioRepo.findByRol('PERSONAL_TRAINER');
    return entrenadores.map((u) => ({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      activo: u.activo,
    }));
  }

  async pausarUsuario(id: number, actor: AuthUser) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new EntityNotFoundDomainException('El usuario no existe.');
    }
    if (usuario.id === actor.id) {
      throw new BusinessRuleViolationException('No podés pausar tu propia cuenta.');
    }
    usuario.pausar();
    const guardado = await this.usuarioRepo.save(usuario);
    return {
      id: guardado.id,
      nombre: guardado.nombre,
      email: guardado.email,
      rol: guardado.rol,
      activo: guardado.activo,
    };
  }

  async reactivarUsuario(id: number) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new EntityNotFoundDomainException('El usuario no existe.');
    }
    usuario.reactivar();
    const guardado = await this.usuarioRepo.save(usuario);
    return {
      id: guardado.id,
      nombre: guardado.nombre,
      email: guardado.email,
      rol: guardado.rol,
      activo: guardado.activo,
    };
  }

  async actualizarUsuario(id: number, dto: UpdateUsuarioAdminDto) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new EntityNotFoundDomainException('El usuario no existe.');
    }
    if (dto.email && dto.email.trim().toLowerCase() !== usuario.email) {
      const otro = await this.usuarioRepo.findByEmail(dto.email);
      if (otro && otro.id !== usuario.id) {
        throw new ConflictDomainException('Ya existe un usuario con ese email.');
      }
    }
    usuario.actualizarDatos(dto.nombre, dto.email);
    if (dto.password) {
      const hash = await bcrypt.hash(dto.password, 10);
      usuario.cambiarPassword(hash);
    }
    const guardado = await this.usuarioRepo.save(usuario);
    return {
      id: guardado.id,
      nombre: guardado.nombre,
      email: guardado.email,
      rol: guardado.rol,
      activo: guardado.activo,
    };
  }
}
