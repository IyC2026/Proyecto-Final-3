import { Inject, Injectable } from '@nestjs/common';
import { ConflictDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  CategoriaEjercicio,
  ICategoriaEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { CreateCategoriaEjercicioDto } from '../dto/ejercicio.dto';
import { EjercicioMapper } from '../mappers/ejercicio.mapper';

@Injectable()
export class CrearCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
  ) {}

  async execute(dto: CreateCategoriaEjercicioDto) {
    const nueva = CategoriaEjercicio.crear({ nombre: dto.nombre });
    const existente = await this.categoriaRepo.findByNombre(nueva.nombre);
    if (existente) {
      if (existente.activo) {
        throw new ConflictDomainException(`Ya existe la categoría "${existente.nombre}".`);
      }
      existente.reactivar();
      const reactivada = await this.categoriaRepo.save(existente);
      return EjercicioMapper.categoriaToDto(reactivada);
    }
    const guardada = await this.categoriaRepo.save(nueva);
    return EjercicioMapper.categoriaToDto(guardada);
  }
}
