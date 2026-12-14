import { Inject, Injectable } from '@nestjs/common';
import { ConflictDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/usuario.domain';

/**
 * Validator de infraestructura: valida reglas que requieren consultar la base de datos.
 */
@Injectable()
export class UsuarioValidator {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async validarEmailUnico(email: string, excluirId?: number): Promise<void> {
    const existente = await this.usuarioRepo.findByEmail(email.trim().toLowerCase());
    if (existente && existente.id !== excluirId) {
      throw new ConflictDomainException('Ya existe un usuario registrado con ese email.');
    }
  }
}
