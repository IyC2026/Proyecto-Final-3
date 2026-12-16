import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  ICategoriaEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { EjercicioMapper } from '../mappers/ejercicio.mapper';

@Injectable()
export class ReactivarCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
  ) {}

  async execute(id: number) {
    const categoria = await this.categoriaRepo.findById(id);
    if (!categoria) {
      throw new EntityNotFoundDomainException('La categoría no existe.');
    }
    categoria.reactivar();
    const guardada = await this.categoriaRepo.save(categoria);
    return EjercicioMapper.categoriaToDto(guardada);
  }
}
