import { Inject, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../../acceso-usuarios/domain/usuario.domain';
import {
  HORARIO_REPOSITORY,
  HorarioTrabajo,
  IHorarioRepository,
} from '../../domain/horario.domain';
import { EntrenadorResolverHelper } from '../../../../shared/infrastructure/helpers/entrenador-resolver.helper';
import { CreateHorarioDto } from '../dto/horario.dto';
import { HorarioMapper } from '../mappers/horario.mapper';

@Injectable()
export class CrearHorarioUseCase {
  constructor(
    @Inject(HORARIO_REPOSITORY)
    private readonly horarioRepo: IHorarioRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  async execute(dto: CreateHorarioDto, trainer: AuthUser) {
    const entrenadorId = await EntrenadorResolverHelper.resolverEntrenadorId(trainer, this.usuarioRepo);
    const horario = HorarioTrabajo.crear({
      entrenadorId,
      diaSemana: dto.dia_semana,
      horaInicio: dto.hora_inicio,
      horaFin: dto.hora_fin,
      notas: dto.notas,
    });
    const guardado = await this.horarioRepo.save(horario);
    return HorarioMapper.toDto(guardado);
  }
}
