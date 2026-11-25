import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HorarioTrabajo, IHorarioRepository } from '../../domain/horario.domain';
import { HorarioOrmEntity } from './horario.orm-entity';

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
