import { Inject, Injectable } from '@nestjs/common';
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
  IHorarioRepository,
  IReservaTurnoRepository,
  obtenerLunesDeSemana,
  RESERVA_TURNO_REPOSITORY,
} from '../../domain/horario.domain';
import { HorarioMapper } from '../mappers/horario.mapper';

@Injectable()
export class HorarioQueryService {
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

  async listarDisponibilidad(user: AuthUser) {
    const entrenadorId = await this.resolverEntrenadorId(user);
    if (!entrenadorId) return [];
    const lista = await this.horarioRepo.findByEntrenadorId(entrenadorId);
    return lista.map(HorarioMapper.toDto);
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
      .map(HorarioMapper.reservaToDto);
  }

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
}
