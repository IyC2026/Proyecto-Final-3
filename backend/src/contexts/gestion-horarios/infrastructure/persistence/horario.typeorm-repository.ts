import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  HorarioTrabajo,
  IHorarioRepository,
  IReservaTurnoRepository,
  ReservaTurno,
} from '../../domain/horario.domain';
import { HorarioOrmEntity, ReservaTurnoOrmEntity } from './horario.orm-entity';

@Injectable()
export class HorarioTypeOrmRepository implements IHorarioRepository {
  constructor(
    @InjectRepository(HorarioOrmEntity)
    private readonly repo: Repository<HorarioOrmEntity>,
  ) {}

  async findByEntrenadorId(entrenadorId: number): Promise<HorarioTrabajo[]> {
    const rows = await this.repo.find({ where: { entrenadorId }, order: { id: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async findById(id: number): Promise<HorarioTrabajo | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async save(horario: HorarioTrabajo): Promise<HorarioTrabajo> {
    const saved = await this.repo.save(HorarioOrmEntity.fromDomain(horario));
    return saved.toDomain();
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}

@Injectable()
export class ReservaTurnoTypeOrmRepository implements IReservaTurnoRepository {
  constructor(
    @InjectRepository(ReservaTurnoOrmEntity)
    private readonly repo: Repository<ReservaTurnoOrmEntity>,
  ) {}

  async findByHorarioIds(horarioIds: number[]): Promise<ReservaTurno[]> {
    if (horarioIds.length === 0) return [];
    const rows = await this.repo.find({
      where: { horarioId: In(horarioIds) },
      order: { semanaInicio: 'ASC', id: 'ASC' },
    });
    return rows.map((r) => r.toDomain());
  }

  async findById(id: number): Promise<ReservaTurno | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async findByDeportistaHorarioSemana(
    deportistaId: number,
    horarioId: number,
    semanaInicio: string,
  ): Promise<ReservaTurno | null> {
    const found = await this.repo.findOne({
      where: { deportistaId, horarioId, semanaInicio },
    });
    return found ? found.toDomain() : null;
  }

  async save(reserva: ReservaTurno): Promise<ReservaTurno> {
    const saved = await this.repo.save(ReservaTurnoOrmEntity.fromDomain(reserva));
    return saved.toDomain();
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async deleteByHorarioId(horarioId: number): Promise<void> {
    await this.repo.delete({ horarioId });
  }
}
