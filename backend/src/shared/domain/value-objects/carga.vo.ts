import { BusinessRuleViolationException } from '../exceptions/domain.exception';

export type UnidadCarga = 'kg' | 'lb' | 'corporal';

const UNIDADES_VALIDAS: readonly UnidadCarga[] = ['kg', 'lb', 'corporal'];

/**
 * Value Object inmutable para la carga de un ejercicio (R7, R17).
 */
export class Carga {
  private constructor(
    public readonly valor: number,
    public readonly unidad: UnidadCarga,
  ) {}

  public static crear(valor: number, unidad: UnidadCarga = 'kg'): Carga {
    if (typeof valor !== 'number' || Number.isNaN(valor) || valor < 0) {
      throw new BusinessRuleViolationException(
        'La carga debe ser un número válido mayor o igual a 0 (R17).',
      );
    }
    if (!UNIDADES_VALIDAS.includes(unidad)) {
      throw new BusinessRuleViolationException(
        `Unidad de carga inválida: ${unidad}. Use kg, lb o corporal.`,
      );
    }
    const redondeado = Math.round(valor * 100) / 100;
    return new Carga(redondeado, unidad);
  }

  public static corporal(): Carga {
    return new Carga(0, 'corporal');
  }

  public equals(otra: Carga): boolean {
    return this.valor === otra.valor && this.unidad === otra.unidad;
  }
}
