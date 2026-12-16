import { Inject, Injectable } from '@nestjs/common';
import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  CategoriaEjercicio,
  ICategoriaEjercicioRepository,
} from '../../domain/ejercicio.domain';

/**
 * Validator de infraestructura: valida reglas que requieren consultar la base de datos.
 * La validación de formato del DTO la cubren los decoradores @IsNotEmpty() / @IsString() en ejercicio.dto.ts.
 */
@Injectable()
export class EjercicioValidator {
  constructor(
    @Inject(CATEGORIA_EJERCICIO_REPOSITORY)
    private readonly categoriaRepo: ICategoriaEjercicioRepository,
  ) {}

  async validarCategoriaActiva(nombreCategoria: string): Promise<CategoriaEjercicio> {
    const categoria = await this.categoriaRepo.findByNombre(nombreCategoria.trim());
    if (!categoria || !categoria.activo) {
      throw new BusinessRuleViolationException(
        `La categoría "${nombreCategoria}" no existe o está eliminada. Seleccioná una activa del desplegable.`,
      );
    }
    return categoria;
  }

  async buscarCategoriaPorNombre(nombre: string): Promise<CategoriaEjercicio | null> {
    return this.categoriaRepo.findByNombre(nombre.trim());
  }
}
