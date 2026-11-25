import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-alumnos/domain/deportista.domain';
import {
  HORARIO_REPOSITORY,
  HorarioTrabajo,
  IHorarioRepository,
} from '../../domain/horario.domain';
import { CreateHorarioDto } from '../dto/horario.dto';

@Injectable()
export class HorarioService {
  constructor(
    @Inject(HORARIO_REPOSITORY)
    private readonly horarioRepo: IHorarioRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async listarDisponibilidad(user: AuthUser) {
    let entrenadorId = user.id;
    if (user.rol === 'DEPORTISTA') {
      const perfil = await this.deportistaRepo.findByUsuarioId(user.id);
      if (!perfil) return [];
      entrenadorId = perfil.entrenadorId;
    }
    const lista = await this.horarioRepo.findByEntrenadorId(entrenadorId);
    return lista.map((h) => this.toSnakeCase(h));
  }

  async crear(dto: CreateHorarioDto, trainer: AuthUser) {
    const horario = HorarioTrabajo.crear({
      entrenadorId: trainer.id,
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
    await this.horarioRepo.delete(id);
    return { deleted: true };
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
