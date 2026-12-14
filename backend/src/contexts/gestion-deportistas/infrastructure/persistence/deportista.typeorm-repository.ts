import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Deportista, IDeportistaRepository } from '../../domain/deportista.domain';
import { DeportistaOrmEntity } from './deportista.orm-entity';

@Injectable()
export class DeportistaTypeOrmRepository implements IDeportistaRepository {
  constructor(
    @InjectRepository(DeportistaOrmEntity)
    private readonly repo: Repository<DeportistaOrmEntity>,
  ) {}

  async findById(id: number): Promise<Deportista | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async findByUsuarioId(usuarioId: number): Promise<Deportista | null> {
    const found = await this.repo.findOne({ where: { usuarioId } });
    return found ? found.toDomain() : null;
  }

  async findByEntrenadorId(entrenadorId: number, incluirInactivos = false): Promise<Deportista[]> {
    const where = incluirInactivos ? { entrenadorId } : { entrenadorId, activo: true };
    const rows = await this.repo.find({ where, order: { id: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async findAll(incluirInactivos = false): Promise<Deportista[]> {
    const where = incluirInactivos ? {} : { activo: true };
    const rows = await this.repo.find({ where, order: { id: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async save(deportista: Deportista): Promise<Deportista> {
    const saved = await this.repo.save(DeportistaOrmEntity.fromDomain(deportista));
    return saved.toDomain();
  }
}
