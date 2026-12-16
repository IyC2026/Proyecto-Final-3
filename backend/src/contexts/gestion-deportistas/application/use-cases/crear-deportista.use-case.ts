import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ActorContext } from '../../../../shared/application/actor-context';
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
import { EntrenadorResolverHelper } from '../../../../shared/infrastructure/helpers/entrenador-resolver.helper';

@Injectable()
export class CrearDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    private readonly validator: DeportistaValidator,
  ) {}

  async execute(dto: CreateDeportistaDto, trainer: ActorContext) {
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

    const entrenadorId = await EntrenadorResolverHelper.resolverEntrenadorId(
      trainer.id,
      trainer.rol,
      this.usuarioRepo,
    );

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
