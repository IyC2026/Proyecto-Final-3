import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  EJERCICIO_REPOSITORY,
  ICategoriaEjercicioRepository,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { EjercicioMapper } from '../mappers/ejercicio.mapper';

@Injectable()
export class EjercicioQueryService {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
  ) {}

  async listar(incluirInactivos = false) {
    const lista = await this.ejercicioRepo.findAll(incluirInactivos);
    return lista.map(EjercicioMapper.toDto);
  }

  async obtener(id: number) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    return EjercicioMapper.toDto(found);
  }

  async listarCategorias(incluirInactivas = false) {
    const lista = await this.categoriaRepo.findAll(incluirInactivas);
    return lista.map(EjercicioMapper.categoriaToDto);
  }
}
