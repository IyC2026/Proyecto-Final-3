import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  EJERCICIO_REPOSITORY,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { EjercicioMapper } from '../mappers/ejercicio.mapper';

@Injectable()
export class ReactivarEjercicioUseCase {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
  ) {}

  async execute(id: number) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    found.reactivar();
    const guardado = await this.ejercicioRepo.save(found);
    return EjercicioMapper.toDto(guardado);
  }
}
