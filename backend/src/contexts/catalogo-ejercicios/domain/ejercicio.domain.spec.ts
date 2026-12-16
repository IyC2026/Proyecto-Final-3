import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { Ejercicio } from './ejercicio.domain';

describe('Ejercicio', () => {
  const crearEjercicio = () =>
    Ejercicio.crear({
      nombre: 'Sentadilla',
      descripcion: 'Descripción',
      grupoMuscular: 'Piernas',
    });

  it('requires a name and a muscle group', () => {
    expect(() =>
      Ejercicio.crear({ nombre: ' ', grupoMuscular: 'Piernas' }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      Ejercicio.crear({ nombre: 'Sentadilla', grupoMuscular: ' ' }),
    ).toThrow(BusinessRuleViolationException);
  });

  it('rejects empty updates and trims supplied descriptions', () => {
    const ejercicio = crearEjercicio();

    expect(() => ejercicio.actualizar({ nombre: ' ' })).toThrow(
      BusinessRuleViolationException,
    );
    expect(() => ejercicio.actualizar({ grupoMuscular: ' ' })).toThrow(
      BusinessRuleViolationException,
    );
    ejercicio.actualizar({ descripcion: '  Nueva descripción  ' });
    expect(ejercicio.descripcion).toBe('Nueva descripción');
  });
});
