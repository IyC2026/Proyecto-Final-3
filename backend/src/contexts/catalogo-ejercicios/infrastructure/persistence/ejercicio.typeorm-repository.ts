import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Ejercicio, IEjercicioRepository } from '../../domain/ejercicio.domain';
import { EjercicioOrmEntity } from './ejercicio.orm-entity';

@Injectable()
export class EjercicioTypeOrmRepository implements IEjercicioRepository {
  constructor(
    @InjectRepository(EjercicioOrmEntity)
    private readonly repo: Repository<EjercicioOrmEntity>,
  ) {}

  async findById(id: number): Promise<Ejercicio | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async findByIds(ids: number[]): Promise<Ejercicio[]> {
    if (ids.length === 0) return [];
    const rows = await this.repo.find({ where: { id: In(ids) } });
    return rows.map((r) => r.toDomain());
  }

  async findAll(): Promise<Ejercicio[]> {
    const rows = await this.repo.find({ order: { nombre: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async save(ejercicio: Ejercicio): Promise<Ejercicio> {
    const saved = await this.repo.save(EjercicioOrmEntity.fromDomain(ejercicio));
    return saved.toDomain();
  }
}
