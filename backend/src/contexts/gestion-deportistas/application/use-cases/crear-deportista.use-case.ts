import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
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
import { DeportistaValidator } from '../../infrastructure/validators/deportista.validator';
import { CreateDeportistaDto } from '../dto/deportista.dto';
import { DeportistaMapper } from '../mappers/deportista.mapper';

@Injectable()
export class CrearDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly validator: DeportistaValidator,
  ) {}

  async execute(dto: CreateDeportistaDto, trainer: AuthUser) {
    let usuario = await this.validator.validarEmailParaDeportista(dto.email);
    if (!usuario) {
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
    return DeportistaMapper.toDto(guardado);
  }
}
