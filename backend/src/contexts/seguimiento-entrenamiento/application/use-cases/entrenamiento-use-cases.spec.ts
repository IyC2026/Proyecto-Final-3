import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  Ejercicio,
  IEjercicioRepository,
} from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import { IDeportistaRepository, Deportista } from '../../../gestion-deportistas/domain/deportista.domain';
import {
  EjercicioPlanificado,
  IRutinaRepository,
  Rutina,
} from '../../../planificacion-rutinas/domain/rutina.domain';
import {
  EntrenamientoRealizado,
  IEntrenamientoRepository,
  RegistroEjercicio,
} from '../../domain/entrenamiento.domain';
import { RegistrosEjercicioFactory } from '../factories/registros-ejercicio.factory';
import { ActualizarEntrenamientoUseCase } from './actualizar-entrenamiento.use-case';
import { RegistrarEntrenamientoUseCase } from './registrar-entrenamiento.use-case';
import { DeportistaEntrenamientoValidator } from '../../infrastructure/validators/deportista-entrenamiento.validator';
import { RegistroEjercicioValidator } from '../../infrastructure/validators/registro-ejercicio.validator';

describe('training write use cases', () => {
  let entrenamientoRepo: jest.Mocked<IEntrenamientoRepository>;
  let rutinaRepo: jest.Mocked<IRutinaRepository>;
  let deportistaRepo: jest.Mocked<IDeportistaRepository>;
  let ejercicioRepo: jest.Mocked<IEjercicioRepository>;

  const crearDeportista = () =>
    Deportista.crear({
      id: 10,
      usuarioId: 20,
      entrenadorId: 30,
      nombre: 'Deportista',
      email: 'deportista@example.com',
      activo: true,
    });

  const crearEjercicio = () =>
    Ejercicio.crear({
      id: 5,
      nombre: 'Sentadilla',
      grupoMuscular: 'Piernas',
    });

  const crearRutina = () =>
    Rutina.crear({
      id: 7,
      nombre: 'Rutina base',
      entrenadorId: 30,
      ejercicios: [
        EjercicioPlanificado.crear({
          ejercicioId: 5,
          ejercicioNombre: 'Sentadilla',
          series: 3,
          repeticiones: 10,
          cargaObjetivo: 20,
          orden: 1,
        }),
      ],
    });

  const registroDto = {
    ejercicio_id: 5,
    series_realizadas: 3,
    repeticiones_realizadas: 10,
    carga_utilizada: 25,
  };

  const crearEntrenamiento = (entrenadorId = 30) =>
    EntrenamientoRealizado.registrar({
      deportistaId: 10,
      entrenadorId,
      fecha: '2026-12-14',
      registros: [
        RegistroEjercicio.crear({
          ejercicioId: 5,
          ejercicioNombre: 'Sentadilla',
          seriesRealizadas: 3,
          repeticionesRealizadas: 10,
          cargaUtilizada: 25,
        }),
      ],
    });

  beforeEach(() => {
    entrenamientoRepo = {
      findById: jest.fn(),
      findHistorialByDeportistaId: jest.fn(),
      findEnProgresoByDeportistaId: jest.fn(),
      save: jest.fn(async (entrenamiento) => entrenamiento),
    };
    rutinaRepo = {
      findById: jest.fn(),
      findByEntrenadorId: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
      findAdaptacionById: jest.fn(),
      saveAdaptacion: jest.fn(),
      findAdaptacionesByDeportistaId: jest.fn(),
    };
    deportistaRepo = {
      findById: jest.fn(),
      findByUsuarioId: jest.fn(),
      findByEntrenadorId: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };
    ejercicioRepo = {
      findById: jest.fn(),
      findByIds: jest.fn().mockResolvedValue([crearEjercicio()]),
      findAll: jest.fn(),
      save: jest.fn(),
    };
  });

  it('records an exercise session with or without a matching routine', async () => {
    deportistaRepo.findById.mockResolvedValue(crearDeportista());
    const useCase = new RegistrarEntrenamientoUseCase(
      entrenamientoRepo,
      rutinaRepo,
      new DeportistaEntrenamientoValidator(deportistaRepo),
      new RegistrosEjercicioFactory(),
      new RegistroEjercicioValidator(ejercicioRepo),
    );

    await useCase.execute(
      {
        deportista_id: 10,
        fecha: '2026-12-14',
        registros: [registroDto],
      },
      { id: 30, rol: 'PERSONAL_TRAINER' },
    );
    expect(rutinaRepo.findById).not.toHaveBeenCalled();

    rutinaRepo.findById.mockResolvedValue(crearRutina());
    await useCase.execute(
      {
        deportista_id: 10,
        rutina_id: 7,
        fecha: '2026-12-14',
        registros: [registroDto],
      },
      { id: 30, rol: 'PERSONAL_TRAINER' },
    );
    expect(rutinaRepo.findById).toHaveBeenCalledWith(7);
    expect(entrenamientoRepo.save).toHaveBeenCalledTimes(2);
  });

  it('rejects missing and unauthorized updates, allowing the owner and admin', async () => {
    const useCase = new ActualizarEntrenamientoUseCase(
      entrenamientoRepo,
      new RegistrosEjercicioFactory(),
      new RegistroEjercicioValidator(ejercicioRepo),
    );
    entrenamientoRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(1, { registros: [registroDto] }, { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    entrenamientoRepo.findById.mockResolvedValue(crearEntrenamiento());
    await expect(
      useCase.execute(1, { registros: [registroDto] }, { id: 31, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(ForbiddenDomainException);

    const entrenamiento = crearEntrenamiento();
    entrenamientoRepo.findById.mockResolvedValue(entrenamiento);
    await useCase.execute(
      1,
      { registros: [registroDto] },
      { id: 30, rol: 'PERSONAL_TRAINER' },
    );
    expect(entrenamiento.observaciones).toBe('');

    entrenamientoRepo.findById.mockResolvedValue(crearEntrenamiento(99));
    await expect(
      useCase.execute(1, { registros: [registroDto] }, { id: 1, rol: 'ADMIN' }),
    ).resolves.toMatchObject({ deportista_id: 10 });
  });
});
