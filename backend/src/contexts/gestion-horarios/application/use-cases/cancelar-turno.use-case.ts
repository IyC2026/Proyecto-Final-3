import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import {
  HORARIO_REPOSITORY,
  IHorarioRepository,
  IReservaTurnoRepository,
  RESERVA_TURNO_REPOSITORY,
} from '../../domain/horario.domain';

@Injectable()
export class CancelarTurnoUseCase {
  constructor(
    @Inject(RESERVA_TURNO_REPOSITORY)
    private readonly reservaRepo: IReservaTurnoRepository,
    @Inject(HORARIO_REPOSITORY)
    private readonly horarioRepo: IHorarioRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async execute(id: number, user: AuthUser) {
    const reserva = await this.reservaRepo.findById(id);
    if (!reserva) {
      throw new EntityNotFoundDomainException('La reserva de turno no existe.');
    }
    if (user.rol === 'DEPORTISTA') {
      const perfil = await this.deportistaRepo.findByUsuarioId(user.id);
      if (!perfil || perfil.id !== reserva.deportistaId) {
        throw new ForbiddenDomainException('No puede cancelar turnos de otro deportista.');
      }
    } else if (user.rol !== 'ADMIN') {
      const horario = await this.horarioRepo.findById(reserva.horarioId);
      if (!horario || horario.entrenadorId !== user.id) {
        throw new ForbiddenDomainException('No puede cancelar turnos de otro entrenador.');
      }
    }
    await this.reservaRepo.delete(id);
    return { deleted: true };
  }
}
