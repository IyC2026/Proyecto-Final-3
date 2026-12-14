import { ForbiddenDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { Deportista } from '../deportista.domain';
import { DeportistaAccesoValidator } from './deportista-acceso.validator';

describe('DeportistaAccesoValidator', () => {
  const deportista = Deportista.crear({
    id: 10,
    usuarioId: 20,
    entrenadorId: 30,
    nombre: 'Deportista',
    email: 'deportista@example.com',
  });

  it('allows admins, the responsible trainer, and the deportista to read', () => {
    expect(() => DeportistaAccesoValidator.validarAccesoLectura(deportista, 99, 'ADMIN')).not.toThrow();
    expect(() =>
      DeportistaAccesoValidator.validarAccesoLectura(deportista, 30, 'PERSONAL_TRAINER'),
    ).not.toThrow();
    expect(() =>
      DeportistaAccesoValidator.validarAccesoLectura(deportista, 20, 'DEPORTISTA'),
    ).not.toThrow();
  });

  it('rejects other trainers and deportistas from reading', () => {
    expect(() =>
      DeportistaAccesoValidator.validarAccesoLectura(deportista, 31, 'PERSONAL_TRAINER'),
    ).toThrow(ForbiddenDomainException);
    expect(() =>
      DeportistaAccesoValidator.validarAccesoLectura(deportista, 21, 'DEPORTISTA'),
    ).toThrow(ForbiddenDomainException);
  });

  it('allows admins and the responsible trainer to write, rejecting other actors', () => {
    expect(() => DeportistaAccesoValidator.validarAccesoEscritura(deportista, 99, 'ADMIN')).not.toThrow();
    expect(() =>
      DeportistaAccesoValidator.validarAccesoEscritura(deportista, 30, 'PERSONAL_TRAINER'),
    ).not.toThrow();
    expect(() =>
      DeportistaAccesoValidator.validarAccesoEscritura(deportista, 31, 'PERSONAL_TRAINER'),
    ).toThrow(ForbiddenDomainException);
  });
});
