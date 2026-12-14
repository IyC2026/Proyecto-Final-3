import { Inject, Injectable } from '@nestjs/common';
import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  EJERCICIO_REPOSITORY,
  Ejercicio,
  IEjercicioRepository,
} from '../../../catalogo-ejercicios/domain/ejercicio.domain';

@Injectable()
export class EjercicioPlanificadoValidator {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
  ) {}

  async validarEjerciciosActivos(ids: number[]): Promise<Map<number, Ejercicio>> {
    const idsUnicos = [...new Set(ids)];
    if (idsUnicos.length === 0) {
      return new Map();
    }

    const encontrados = await this.ejercicioRepo.findByIds(idsUnicos);
    const ejerciciosPorId = new Map(encontrados.map((ejercicio) => [ejercicio.id!, ejercicio]));

    for (const id of idsUnicos) {
      const ejercicio = ejerciciosPorId.get(id);
      if (!ejercicio || !ejercicio.activo) {
        throw new BusinessRuleViolationException(
          `El ejercicio con ID ${id} no existe o fue eliminado del catálogo (R5).`,
        );
      }
    }

    return ejerciciosPorId;
  }
}
