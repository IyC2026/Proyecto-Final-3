import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  EntrenamientoRealizado,
  IEntrenamientoRepository,
} from '../../domain/entrenamiento.domain';
import {
  EntrenamientoOrmEntity,
  RegistroEjercicioOrmEntity,
} from './entrenamiento.orm-entity';

@Injectable()
export class EntrenamientoTypeOrmRepository implements IEntrenamientoRepository {
  constructor(
    @InjectRepository(EntrenamientoOrmEntity)
    private readonly repo: Repository<EntrenamientoOrmEntity>,
    @InjectRepository(RegistroEjercicioOrmEntity)
    private readonly registroRepo: Repository<RegistroEjercicioOrmEntity>,
  ) {}

  async findById(id: number): Promise<EntrenamientoRealizado | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  /**
   * R14: El historial se construye únicamente con entrenamientos guardados como REALIZADO.
   */
  async findHistorialByDeportistaId(deportistaId: number): Promise<EntrenamientoRealizado[]> {
    const rows = await this.repo.find({
      where: { deportistaId, estado: 'REALIZADO' },
      order: { fecha: 'DESC', id: 'DESC' },
    });
    return rows.map((r) => r.toDomain());
  }

  async findEnProgresoByDeportistaId(deportistaId: number): Promise<EntrenamientoRealizado[]> {
    const rows = await this.repo.find({
      where: { deportistaId, estado: 'EN_PROGRESO' },
      order: { fecha: 'DESC', id: 'DESC' },
    });
    return rows.map((r) => r.toDomain());
  }

  async save(entrenamiento: EntrenamientoRealizado): Promise<EntrenamientoRealizado> {
    if (entrenamiento.id) {
      await this.registroRepo.delete({ entrenamiento: { id: entrenamiento.id } });
    }
    const saved = await this.repo.save(EntrenamientoOrmEntity.fromDomain(entrenamiento));
    return saved.toDomain();
  }
}
