import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  HORARIO_REPOSITORY,
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  RESERVA_TURNO_REPOSITORY,
} from '../../domain/horario.domain';

/**
 * Validator de infraestructura: valida reglas que requieren consultar la base de datos.
 */
@Injectable()
export class HorarioValidator {
  constructor(
    @Inject(HORARIO_REPOSITORY)
    private readonly horarioRepo: IHorarioRepository,
    @Inject(RESERVA_TURNO_REPOSITORY)
    private readonly reservaRepo: IReservaTurnoRepository,
  ) {}

  async validarHorarioExiste(id: number): Promise<HorarioTrabajo> {
    const horario = await this.horarioRepo.findById(id);
    if (!horario) {
      throw new EntityNotFoundDomainException('El bloque horario no existe.');
    }
    return horario;
  }

  validarHorarioPerteneceAEntrenador(horario: HorarioTrabajo, entrenadorId: number, rol: string): void {
    if (horario.entrenadorId !== entrenadorId && rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No puede operar sobre horarios de otro entrenador.');
    }
  }

  async validarReservaNoDuplicada(
    deportistaId: number,
    horarioId: number,
    semanaInicio: string,
  ): Promise<void> {
    const existente = await this.reservaRepo.findByDeportistaHorarioSemana(
      deportistaId,
      horarioId,
      semanaInicio,
    );
    if (existente) {
      throw new BusinessRuleViolationException('Ya pediste este turno para esa semana.');
    }
  }
}
