import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../../acceso-usuarios/domain/usuario.domain';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import {
  HORARIO_REPOSITORY,
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  obtenerLunesDeSemana,
  RESERVA_TURNO_REPOSITORY,
  ReservaTurno,
} from '../../domain/horario.domain';
import { CreateHorarioDto, CreateReservaTurnoDto } from '../dto/horario.dto';

@Injectable()
export class HorarioService {
  constructor(
    @Inject(HORARIO_REPOSITORY)
    private readonly horarioRepo: IHorarioRepository,
    @Inject(RESERVA_TURNO_REPOSITORY)
    private readonly reservaRepo: IReservaTurnoRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  private async resolverEntrenadorId(user: AuthUser): Promise<number | null> {
    if (user.rol === 'DEPORTISTA') {
      const perfil = await this.deportistaRepo.findByUsuarioId(user.id);
      return perfil ? perfil.entrenadorId : null;
    }
    if (user.rol === 'ADMIN') {
      const entrenadores = await this.usuarioRepo.findByRol('PERSONAL_TRAINER');
      return entrenadores[0]?.id ?? user.id;
    }
    return user.id;
  }

  async listarDisponibilidad(user: AuthUser) {
    const entrenadorId = await this.resolverEntrenadorId(user);
    if (!entrenadorId) return [];
    const lista = await this.horarioRepo.findByEntrenadorId(entrenadorId);
    return lista.map((h) => this.toSnakeCase(h));
  }

  async crear(dto: CreateHorarioDto, trainer: AuthUser) {
    const entrenadorId = (await this.resolverEntrenadorId(trainer)) ?? trainer.id;
    const horario = HorarioTrabajo.crear({
      entrenadorId,
      diaSemana: dto.dia_semana,
      horaInicio: dto.hora_inicio,
      horaFin: dto.hora_fin,
      notas: dto.notas,
    });
    const guardado = await this.horarioRepo.save(horario);
    return this.toSnakeCase(guardado);
  }

  async eliminar(id: number, trainer: AuthUser) {
    const found = await this.horarioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El bloque horario no existe.');
    }
    if (found.entrenadorId !== trainer.id && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No puede eliminar horarios de otro entrenador.');
    }
    await this.reservaRepo.deleteByHorarioId(id);
    await this.horarioRepo.delete(id);
    return { deleted: true };
  }

  async listarReservas(user: AuthUser) {
    const entrenadorId = await this.resolverEntrenadorId(user);
    if (!entrenadorId) return [];
    const horarios = await this.horarioRepo.findByEntrenadorId(entrenadorId);
    const horarioIds = horarios.map((h) => h.id!).filter(Boolean);
    const lunesActual = obtenerLunesDeSemana(new Date());
    const reservas = await this.reservaRepo.findByHorarioIds(horarioIds);
    return reservas
      .filter((r) => r.semanaInicio >= lunesActual)
      .map((r) => this.reservaToSnakeCase(r));
  }

  async pedirTurno(dto: CreateReservaTurnoDto, user: AuthUser) {
    const perfil = await this.deportistaRepo.findByUsuarioId(user.id);
    if (!perfil) {
      throw new EntityNotFoundDomainException('Perfil de deportista no encontrado.');
    }
    const horario = await this.horarioRepo.findById(dto.horario_id);
    if (!horario) {
      throw new EntityNotFoundDomainException('El bloque horario no existe.');
    }
    if (horario.entrenadorId !== perfil.entrenadorId) {
      throw new ForbiddenDomainException('El turno seleccionado no pertenece a tu entrenador.');
    }
    const ahora = new Date();
    const lunesActual = obtenerLunesDeSemana(ahora);
    if (dto.semana_inicio === lunesActual) {
      const ordenDias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
      const diaNorm = horario.diaSemana
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const diaIdx = ordenDias.indexOf(diaNorm);
      const hoyIdx = (ahora.getDay() + 6) % 7;
      if (diaIdx !== -1 && diaIdx < hoyIdx) {
        throw new BusinessRuleViolationException(
          'No se puede pedir un turno de un día que ya pasó.',
        );
      }
    }
    const existente = await this.reservaRepo.findByDeportistaHorarioSemana(
      perfil.id!,
      dto.horario_id,
      dto.semana_inicio,
    );
    if (existente) {
      throw new BusinessRuleViolationException('Ya pediste este turno para esa semana.');
    }
    const reserva = ReservaTurno.crear({
      horarioId: dto.horario_id,
      deportistaId: perfil.id!,
      deportistaNombre: perfil.nombre,
      semanaInicio: dto.semana_inicio,
      validarSemana: true,
    });
    const guardada = await this.reservaRepo.save(reserva);
    return this.reservaToSnakeCase(guardada);
  }

  async cancelarTurno(id: number, user: AuthUser) {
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

  private reservaToSnakeCase(r: ReservaTurno) {
    return {
      id: r.id,
      horario_id: r.horarioId,
      deportista_id: r.deportistaId,
      deportista_nombre: r.deportistaNombre,
      semana_inicio: r.semanaInicio,
      created_at: r.createdAt.toISOString(),
    };
  }

  private toSnakeCase(h: HorarioTrabajo) {
    return {
      id: h.id,
      entrenador_id: h.entrenadorId,
      dia_semana: h.diaSemana,
      hora_inicio: h.horaInicio,
      hora_fin: h.horaFin,
      notas: h.notas,
    };
  }
}
