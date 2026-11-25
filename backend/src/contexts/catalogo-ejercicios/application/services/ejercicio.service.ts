import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  EJERCICIO_REPOSITORY,
  Ejercicio,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { CreateEjercicioDto, UpdateEjercicioDto } from '../dto/ejercicio.dto';

@Injectable()
export class EjercicioService {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
  ) {}

  async listar() {
    const lista = await this.ejercicioRepo.findAll();
    return lista.map((e) => this.toSnakeCase(e));
  }

  async obtener(id: number) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    return this.toSnakeCase(found);
  }

  async crear(dto: CreateEjercicioDto) {
    const ejercicio = Ejercicio.crear({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      grupoMuscular: dto.grupo_muscular,
    });
    const guardado = await this.ejercicioRepo.save(ejercicio);
    return this.toSnakeCase(guardado);
  }

  async actualizar(id: number, dto: UpdateEjercicioDto) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    found.actualizar({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      grupoMuscular: dto.grupo_muscular,
    });
    const guardado = await this.ejercicioRepo.save(found);
    return this.toSnakeCase(guardado);
  }

  private toSnakeCase(e: Ejercicio) {
    return {
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      grupo_muscular: e.grupoMuscular,
    };
  }
}
