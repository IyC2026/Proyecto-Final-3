import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { Ejercicio } from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import { EjerciciosPlanificadosFactory } from './ejercicios-planificados.factory';

describe('EjerciciosPlanificadosFactory', () => {
  let factory: EjerciciosPlanificadosFactory;

  beforeEach(() => {
    factory = new EjerciciosPlanificadosFactory();
  });

  it('construye la lista usando el catálogo validado y aplica valores por defecto', () => {
    const ejercicio = Ejercicio.crear({
      id: 1,
      nombre: 'Sentadilla',
      grupoMuscular: 'Piernas',
    });

    const resultado = factory.crear(
      [
        {
          ejercicio_id: 1,
          series: 3,
          repeticiones: 8,
          orden: 1,
        },
      ],
      new Map([[1, ejercicio]]),
    );

    expect(resultado[0].ejercicioNombre).toBe('Sentadilla');
    expect(resultado[0].cargaObjetivo.valor).toBe(0);
    expect(resultado[0].cargaObjetivo.unidad).toBe('kg');
  });

  it('rechaza construir una lista vacía', () => {
    expect(() => factory.crear([], new Map())).toThrow(BusinessRuleViolationException);
  });
});
