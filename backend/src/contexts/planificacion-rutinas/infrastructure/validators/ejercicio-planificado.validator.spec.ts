import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  Ejercicio,
  IEjercicioRepository,
} from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import { EjercicioPlanificadoValidator } from './ejercicio-planificado.validator';

describe('EjercicioPlanificadoValidator', () => {
  let ejercicioRepo: jest.Mocked<IEjercicioRepository>;
  let validator: EjercicioPlanificadoValidator;

  beforeEach(() => {
    ejercicioRepo = {
      findById: jest.fn(),
      findByIds: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };
    validator = new EjercicioPlanificadoValidator(ejercicioRepo);
  });

  it('consulta IDs únicos y devuelve los ejercicios activos encontrados', async () => {
    const ejercicio = Ejercicio.crear({
      id: 1,
      nombre: 'Sentadilla',
      grupoMuscular: 'Piernas',
    });
    ejercicioRepo.findByIds.mockResolvedValue([ejercicio]);

    const resultado = await validator.validarEjerciciosActivos([1, 1]);

    expect(ejercicioRepo.findByIds).toHaveBeenCalledWith([1]);
    expect(resultado.get(1)).toBe(ejercicio);
  });

  it('rechaza ejercicios inexistentes o inactivos', async () => {
    const inactivo = Ejercicio.crear({
      id: 2,
      nombre: 'Prensa',
      grupoMuscular: 'Piernas',
      activo: false,
    });
    ejercicioRepo.findByIds.mockResolvedValue([inactivo]);

    await expect(validator.validarEjerciciosActivos([2])).rejects.toThrow(
      BusinessRuleViolationException,
    );

    ejercicioRepo.findByIds.mockResolvedValue([]);
    await expect(validator.validarEjerciciosActivos([999])).rejects.toThrow(
      BusinessRuleViolationException,
    );
  });
});
