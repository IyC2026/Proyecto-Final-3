import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AdaptacionIndividual,
  IRutinaRepository,
  Rutina,
} from '../../domain/rutina.domain';
import {
  AdaptacionOrmEntity,
  EjercicioPlanificadoOrmEntity,
  RutinaOrmEntity,
} from './rutina.orm-entity';

@Injectable()
export class RutinaTypeOrmRepository implements IRutinaRepository {
  constructor(
    @InjectRepository(RutinaOrmEntity)
    private readonly rutinaRepo: Repository<RutinaOrmEntity>,
    @InjectRepository(EjercicioPlanificadoOrmEntity)
    private readonly ejercicioPlanificadoRepo: Repository<EjercicioPlanificadoOrmEntity>,
    @InjectRepository(AdaptacionOrmEntity)
    private readonly adaptacionRepo: Repository<AdaptacionOrmEntity>,
  ) {}

  async findById(id: number): Promise<Rutina | null> {
    const found = await this.rutinaRepo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async findByEntrenadorId(entrenadorId: number, incluirInactivas = false): Promise<Rutina[]> {
    const where = incluirInactivas ? { entrenadorId } : { entrenadorId, activo: true };
    const rows = await this.rutinaRepo.find({ where, order: { id: 'DESC' } });
    return rows.map((r) => r.toDomain());
  }

  async findAll(incluirInactivas = false): Promise<Rutina[]> {
    const where = incluirInactivas ? {} : { activo: true };
    const rows = await this.rutinaRepo.find({ where, order: { id: 'DESC' } });
    return rows.map((r) => r.toDomain());
  }

  async save(rutina: Rutina): Promise<Rutina> {
    if (rutina.id) {
      await this.ejercicioPlanificadoRepo.delete({ rutina: { id: rutina.id } });
    }
    const saved = await this.rutinaRepo.save(RutinaOrmEntity.fromDomain(rutina));
    return saved.toDomain();
  }

  async findAdaptacionById(id: number): Promise<AdaptacionIndividual | null> {
    const found = await this.adaptacionRepo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async saveAdaptacion(adaptacion: AdaptacionIndividual): Promise<AdaptacionIndividual> {
    const saved = await this.adaptacionRepo.save(AdaptacionOrmEntity.fromDomain(adaptacion));
    return saved.toDomain();
  }

  async findAdaptacionesByDeportistaId(
    deportistaId: number,
    incluirInactivas = false,
  ): Promise<AdaptacionIndividual[]> {
    const where = incluirInactivas ? { deportistaId } : { deportistaId, activa: true };
    const rows = await this.adaptacionRepo.find({
      where,
      order: { id: 'DESC' },
    });
    return rows.map((r) => r.toDomain());
  }
}
