import { BusinessRuleViolationException } from '../exceptions/domain.exception';

/**
 * Value Object inmutable para la cantidad de series (R6).
 */
export class CantidadSeries {
  private constructor(public readonly valor: number) {}

  public static crear(valor: number): CantidadSeries {
    if (!Number.isInteger(valor) || valor <= 0) {
      throw new BusinessRuleViolationException(
        'La cantidad de series debe ser un entero mayor que cero (R6).',
      );
    }
    return new CantidadSeries(valor);
  }
}

/**
 * Value Object inmutable para la cantidad de repeticiones (R6).
 */
export class CantidadRepeticiones {
  private constructor(public readonly valor: number) {}

  public static crear(valor: number): CantidadRepeticiones {
    if (!Number.isInteger(valor) || valor <= 0) {
      throw new BusinessRuleViolationException(
        'La cantidad de repeticiones debe ser un entero mayor que cero (R6).',
      );
    }
    return new CantidadRepeticiones(valor);
  }
}

/**
 * Value Object inmutable para la fecha de un entrenamiento realizado (R11).
 */
export class FechaEntrenamiento {
  private constructor(public readonly valor: Date) {}

  public static crear(fecha: Date | string): FechaEntrenamiento {
    const parsed = fecha instanceof Date ? new Date(fecha.getTime()) : new Date(fecha);
    if (Number.isNaN(parsed.getTime())) {
      throw new BusinessRuleViolationException(
        'La fecha de entrenamiento no es válida (R11).',
      );
    }
    return new FechaEntrenamiento(parsed);
  }

  public toISOString(): string {
    return this.valor.toISOString();
  }
}
