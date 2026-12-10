import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import {
  ConflictDomainException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../../../acceso-usuarios/domain/usuario.domain';
import {
  DEPORTISTA_REPOSITORY,
  Deportista,
  IDeportistaRepository,
} from '../../domain/deportista.domain';
import { CreateDeportistaDto, UpdateDeportistaDto } from '../dto/deportista.dto';

@Injectable()
export class DeportistaService {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async crear(dto: CreateDeportistaDto, trainer: AuthUser) {
    let usuario = await this.usuarioRepo.findByEmail(dto.email);
    if (usuario) {
      if (usuario.rol !== 'DEPORTISTA') {
        throw new ConflictDomainException(
          'El email pertenece a un usuario que no tiene rol de Deportista.',
        );
      }
      const perfilExistente = await this.deportistaRepo.findByUsuarioId(usuario.id!);
      if (perfilExistente) {
        throw new ConflictDomainException(
          'Ya existe un deportista registrado con ese email (R1).',
        );
      }
    } else {
      const passwordHash = await bcrypt.hash(dto.password || '123456', 10);
      usuario = await this.usuarioRepo.save(
        Usuario.crear({
          nombre: dto.nombre,
          email: dto.email,
          passwordHash,
          rol: 'DEPORTISTA',
        }),
      );
    }

    let entrenadorId = trainer.id;
    if (trainer.rol === 'ADMIN') {
      const entrenadores = await this.usuarioRepo.findByRol('PERSONAL_TRAINER');
      if (entrenadores[0]?.id) {
        entrenadorId = entrenadores[0].id;
      }
    }

    const deportista = Deportista.crear({
      usuarioId: usuario.id!,
      entrenadorId,
      nombre: dto.nombre,
      email: dto.email,
      objetivo: dto.objetivo,
    });
    const guardado = await this.deportistaRepo.save(deportista);
    return this.toSnakeCase(guardado);
  }

  async listarPorEntrenador(actor: AuthUser, incluirInactivos = false) {
    const lista =
      actor.rol === 'ADMIN'
        ? await this.deportistaRepo.findAll(incluirInactivos)
        : await this.deportistaRepo.findByEntrenadorId(actor.id, incluirInactivos);
    return lista.map((d) => this.toSnakeCase(d));
  }

  async obtenerMiPerfil(user: AuthUser) {
    const found = await this.deportistaRepo.findByUsuarioId(user.id);
    if (!found) {
      throw new EntityNotFoundDomainException('No se encontró el perfil de deportista.');
    }
    return this.toSnakeCase(found);
  }

  async obtenerPorId(id: number, actor: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    this.validarAcceso(deportista, actor);
    return this.toSnakeCase(deportista);
  }

  async actualizar(id: number, dto: UpdateDeportistaDto, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Un personal trainer solo puede gestionar a sus propios deportistas (R2).',
      );
    }
    deportista.actualizarDatos(dto.nombre, dto.objetivo);
    const actualizado = await this.deportistaRepo.save(deportista);
    return this.toSnakeCase(actualizado);
  }

  async desvincular(id: number, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Un personal trainer solo puede desvincular a sus propios deportistas (R2).',
      );
    }
    deportista.desvincular();
    const guardado = await this.deportistaRepo.save(deportista);
    const usuario = await this.usuarioRepo.findById(deportista.usuarioId);
    if (usuario) {
      usuario.pausar();
      await this.usuarioRepo.save(usuario);
    }
    return this.toSnakeCase(guardado);
  }

  async reactivar(id: number, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Un personal trainer solo puede reactivar a sus propios deportistas (R2).',
      );
    }
    deportista.reactivar();
    const guardado = await this.deportistaRepo.save(deportista);
    const usuario = await this.usuarioRepo.findById(deportista.usuarioId);
    if (usuario) {
      usuario.reactivar();
      await this.usuarioRepo.save(usuario);
    }
    return this.toSnakeCase(guardado);
  }

  async cambiarPassword(id: number, nuevaPassword: string, trainer: AuthUser) {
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

  private validarAcceso(deportista: Deportista, actor: AuthUser): void {
    if (actor.rol === 'ADMIN') return;
    if (actor.rol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actor.id)) return;
    if (actor.rol === 'DEPORTISTA' && deportista.usuarioId === actor.id) return;
    throw new ForbiddenDomainException(
      'No tiene permisos para acceder a este deportista (R2, R3).',
    );
  }

  private toSnakeCase(d: Deportista) {
    return {
      id: d.id,
      usuario_id: d.usuarioId,
      entrenador_id: d.entrenadorId,
      nombre: d.nombre,
      email: d.email,
      objetivo: d.objetivo,
      activo: d.activo,
    };
  }
}
