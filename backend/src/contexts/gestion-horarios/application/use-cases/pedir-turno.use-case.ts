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
  IReservaTurnoRepository,
  RESERVA_TURNO_REPOSITORY,
  ReservaTurno,
} from '../../domain/horario.domain';
import { HorarioDisponibilidadValidator } from '../../domain/validators/horario-disponibilidad.validator';
import { HorarioValidator } from '../../infrastructure/validators/horario.validator';
import { CreateReservaTurnoDto } from '../dto/horario.dto';
import { HorarioMapper } from '../mappers/horario.mapper';

@Injectable()
export class PedirTurnoUseCase {
  constructor(
    @Inject(RESERVA_TURNO_REPOSITORY)
    private readonly reservaRepo: IReservaTurnoRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    private readonly validator: HorarioValidator,
  ) {}

  async execute(dto: CreateReservaTurnoDto, user: AuthUser) {
    const perfil = await this.deportistaRepo.findByUsuarioId(user.id);
    if (!perfil) {
      throw new EntityNotFoundDomainException('Perfil de deportista no encontrado.');
    }
    const horario = await this.validator.validarHorarioExiste(dto.horario_id);
    if (horario.entrenadorId !== perfil.entrenadorId) {
      throw new ForbiddenDomainException('El turno seleccionado no pertenece a tu entrenador.');
    }
    await this.validator.validarReservaNoDuplicada(perfil.id!, dto.horario_id, dto.semana_inicio);

    // Todas las validaciones antes de construir el agregado
    const ahora = new Date();
    HorarioDisponibilidadValidator.validarDiaNoHaPasado(horario.diaSemana, dto.semana_inicio, ahora);

    const reserva = ReservaTurno.crear({
      horarioId: dto.horario_id,
      deportistaId: perfil.id!,
      deportistaNombre: perfil.nombre,
      semanaInicio: dto.semana_inicio,
      validarSemana: true,
      fechaReferencia: ahora,
    });

    const guardada = await this.reservaRepo.save(reserva);
    return HorarioMapper.reservaToDto(guardada);
  }
}
