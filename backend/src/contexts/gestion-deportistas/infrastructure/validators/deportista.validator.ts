import { Inject, Injectable } from '@nestjs/common';
import {
  ConflictDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
  Usuario,
} from '../../../acceso-usuarios/domain/usuario.domain';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../domain/deportista.domain';

/**
 * Validator de infraestructura: valida reglas que requieren consultar la base de datos.
 */
@Injectable()
export class DeportistaValidator {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  /**
   * Verifica si el email ya está en uso y si puede vincularse como deportista.
   * Devuelve el Usuario existente si ya tiene rol DEPORTISTA, o null si hay que crearlo.
   */
  async validarEmailParaDeportista(email: string): Promise<Usuario | null> {
    const usuario = await this.usuarioRepo.findByEmail(email.trim().toLowerCase());
    if (!usuario) return null;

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
    return usuario;
  }
}
