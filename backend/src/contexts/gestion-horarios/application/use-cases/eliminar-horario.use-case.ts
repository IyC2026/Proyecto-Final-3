import { Inject, Injectable } from '@nestjs/common';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  HORARIO_REPOSITORY,
  IHorarioRepository,
  IReservaTurnoRepository,
  RESERVA_TURNO_REPOSITORY,
} from '../../domain/horario.domain';
import { HorarioValidator } from '../../infrastructure/validators/horario.validator';

@Injectable()
export class EliminarHorarioUseCase {
  constructor(
    @Inject(HORARIO_REPOSITORY)
    private readonly horarioRepo: IHorarioRepository,
    @Inject(RESERVA_TURNO_REPOSITORY)
    private readonly reservaRepo: IReservaTurnoRepository,
    private readonly validator: HorarioValidator,
  ) {}

  async execute(id: number, trainer: AuthUser) {
    const horario = await this.validator.validarHorarioExiste(id);
    this.validator.validarHorarioPerteneceAEntrenador(horario, trainer.id, trainer.rol);
    await this.reservaRepo.deleteByHorarioId(id);
    await this.horarioRepo.delete(id);
    return { deleted: true };
  }
}
