import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  CategoriaEjercicio,
  CATEGORIA_EJERCICIO_REPOSITORY,
  ICategoriaEjercicioRepository,
} from '../../domain/ejercicio.domain';

@Injectable()
export class EjercicioValidator {
  constructor(
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
  ) {}

  async validarCategoriaActiva(nombreCategoria: string): Promise<CategoriaEjercicio> {
    const limpio = nombreCategoria?.trim();
    if (!limpio) {
      throw new BusinessRuleViolationException('Debe seleccionar una categoría válida.');
    }
    const categoria = await this.categoriaRepo.findByNombre(limpio);
    if (!categoria || !categoria.activo) {
      throw new BusinessRuleViolationException(
        `La categoría "${limpio}" no existe o está eliminada. Seleccioná una activa del desplegable.`,
      );
    }
    return categoria;
  }
}
