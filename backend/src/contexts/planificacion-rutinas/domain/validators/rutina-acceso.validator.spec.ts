import { ForbiddenDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { AdaptacionIndividual, EjercicioPlanificado, Rutina } from '../rutina.domain';
import { RutinaAccesoValidator } from './rutina-acceso.validator';

describe('RutinaAccesoValidator', () => {
  const ejercicio = EjercicioPlanificado.crear({
    ejercicioId: 1,
    ejercicioNombre: 'Sentadilla',
    dia: 'Día 1',
    series: 3,
    repeticiones: 10,
    cargaObjetivo: 40,
    orden: 1,
  });

  const rutina = Rutina.crear({
    id: 10,
    nombre: 'Fuerza',
    entrenadorId: 30,
    ejercicios: [ejercicio],
  });

  const adaptacion = AdaptacionIndividual.crear({
    id: 20,
    rutinaBaseId: 10,
    rutinaNombre: 'Fuerza',
    deportistaId: 50,
    entrenadorId: 30,
    ejercicios: [ejercicio],
  });

  it('allows admins and the owning trainer to operate on a routine or adaptation', () => {
    expect(() =>
      RutinaAccesoValidator.validarAccesoEscritura(rutina, 99, 'ADMIN'),
    ).not.toThrow();
    expect(() =>
      RutinaAccesoValidator.validarAccesoEscritura(rutina, 30, 'PERSONAL_TRAINER'),
    ).not.toThrow();
    expect(() =>
      RutinaAccesoValidator.validarAccesoEscritura(adaptacion, 30, 'PERSONAL_TRAINER'),
    ).not.toThrow();
  });

  it('rejects other trainers or athletes from modifying routines or adaptations', () => {
    expect(() =>
      RutinaAccesoValidator.validarAccesoEscritura(rutina, 31, 'PERSONAL_TRAINER'),
    ).toThrow(ForbiddenDomainException);
    expect(() =>
      RutinaAccesoValidator.validarAccesoEscritura(adaptacion, 31, 'PERSONAL_TRAINER'),
    ).toThrow(ForbiddenDomainException);
    expect(() =>
      RutinaAccesoValidator.validarAccesoEscritura(rutina, 50, 'DEPORTISTA'),
    ).toThrow(ForbiddenDomainException);
  });
});
