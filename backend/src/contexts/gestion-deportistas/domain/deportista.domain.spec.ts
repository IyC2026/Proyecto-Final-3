import { BusinessRuleViolationException } from '../../../shared/domain/exceptions/domain.exception';
import { Deportista } from './deportista.domain';

describe('Deportista', () => {
  const crearDeportista = () =>
    Deportista.crear({
      usuarioId: 20,
      entrenadorId: 30,
      nombre: 'Deportista',
      email: 'deportista@example.com',
    });

  it('requires a name, valid email, and responsible trainer', () => {
    expect(() =>
      Deportista.crear({
        usuarioId: 20,
        entrenadorId: 30,
        nombre: ' ',
        email: 'deportista@example.com',
      }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      Deportista.crear({
        usuarioId: 20,
        entrenadorId: 30,
        nombre: 'Deportista',
        email: 'invalid',
      }),
    ).toThrow(BusinessRuleViolationException);
    expect(() =>
      Deportista.crear({
        usuarioId: 20,
        entrenadorId: 0,
        nombre: 'Deportista',
        email: 'deportista@example.com',
      }),
    ).toThrow(BusinessRuleViolationException);
  });

  it('rejects an empty updated name and defaults a blank objective', () => {
    const deportista = crearDeportista();

    expect(() => deportista.actualizarDatos(' ')).toThrow(
      BusinessRuleViolationException,
    );
    deportista.actualizarDatos(undefined, ' ');
    expect(deportista.objetivo).toBe('General');
    deportista.actualizarDatos(undefined, 'Fuerza');
    expect(deportista.objetivo).toBe('Fuerza');
  });
});
