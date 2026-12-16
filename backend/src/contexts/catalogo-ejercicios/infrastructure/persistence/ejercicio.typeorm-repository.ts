import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  CategoriaEjercicio,
  Ejercicio,
  ICategoriaEjercicioRepository,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { CategoriaEjercicioOrmEntity, EjercicioOrmEntity } from './ejercicio.orm-entity';

@Injectable()
export class CategoriaEjercicioTypeOrmRepository implements ICategoriaEjercicioRepository {
  constructor(
    @InjectRepository(CategoriaEjercicioOrmEntity)
    private readonly repo: Repository<CategoriaEjercicioOrmEntity>,
  ) {}

  async findAll(incluirInactivas = false): Promise<CategoriaEjercicio[]> {
    const where = incluirInactivas ? {} : { activo: true };
    const rows = await this.repo.find({ where, order: { nombre: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async findById(id: number): Promise<CategoriaEjercicio | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? found.toDomain() : null;
  }

  async findByNombre(nombre: string): Promise<CategoriaEjercicio | null> {
    const limpio = nombre.trim().toLowerCase();
    const rows = await this.repo.find();
    const match = rows.find((r) => r.nombre.trim().toLowerCase() === limpio);
    return match ? match.toDomain() : null;
  }

  async save(categoria: CategoriaEjercicio): Promise<CategoriaEjercicio> {
    const saved = await this.repo.save(CategoriaEjercicioOrmEntity.fromDomain(categoria));
    return saved.toDomain();
  }
}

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

  async findAll(incluirInactivos = false): Promise<Ejercicio[]> {
    const where = incluirInactivos ? {} : { activo: true };
    const rows = await this.repo.find({ where, order: { nombre: 'ASC' } });
    return rows.map((r) => r.toDomain());
  }

  async save(ejercicio: Ejercicio): Promise<Ejercicio> {
    const saved = await this.repo.save(EjercicioOrmEntity.fromDomain(ejercicio));
    return saved.toDomain();
  }
}
