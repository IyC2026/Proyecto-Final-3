import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { Ejercicio } from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import { RegistrosEjercicioFactory } from './registros-ejercicio.factory';

describe('RegistrosEjercicioFactory', () => {
  const factory = new RegistrosEjercicioFactory();

  it('construye registros desde el catálogo validado y aplica valores por defecto', () => {
    const ejercicio = Ejercicio.crear({
      id: 1,
      nombre: 'Sentadilla',
      grupoMuscular: 'Piernas',
    });

    const resultado = factory.crear(
      [
        {
          ejercicio_id: 1,
          series_realizadas: 3,
          repeticiones_realizadas: 8,
          carga_utilizada: 40,
        },
      ],
      new Map([[1, ejercicio]]),
    );

    expect(resultado[0].ejercicioNombre).toBe('Sentadilla');
    expect(resultado[0].cargaUtilizada.unidad).toBe('kg');
    expect(resultado[0].completado).toBe(true);
    expect(resultado[0].esExtra).toBe(false);
  });

  it('rechaza una lista vacía', () => {
    expect(() => factory.crear([], new Map())).toThrow(BusinessRuleViolationException);
  });
});
