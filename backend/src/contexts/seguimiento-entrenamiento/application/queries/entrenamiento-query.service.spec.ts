import { Ejercicio, IEjercicioRepository } from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import {
  Deportista,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import {
  AdaptacionIndividual,
  EjercicioPlanificado,
  IRutinaRepository,
} from '../../../planificacion-rutinas/domain/rutina.domain';
import {
  ENTRENAMIENTO_REPOSITORY,
  EntrenamientoRealizado,
  IEntrenamientoRepository,
  RegistroEjercicio,
} from '../../domain/entrenamiento.domain';
import { EntrenamientoQueryService } from './entrenamiento-query.service';

describe('EntrenamientoQueryService', () => {
  let entrenamientoRepo: jest.Mocked<IEntrenamientoRepository>;
  let deportistaRepo: jest.Mocked<IDeportistaRepository>;
  let ejercicioRepo: jest.Mocked<IEjercicioRepository>;
  let rutinaRepo: jest.Mocked<IRutinaRepository>;
  let queryService: EntrenamientoQueryService;

  beforeEach(() => {
    entrenamientoRepo = {
      findById: jest.fn(),
      findHistorialByDeportistaId: jest.fn(),
      findEnProgresoByDeportistaId: jest.fn(),
      save: jest.fn(),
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
      findByIds: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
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
    queryService = new EntrenamientoQueryService(
      entrenamientoRepo,
      deportistaRepo,
      ejercicioRepo,
      rutinaRepo,
    );
  });

  it('calcula evolución por categoría y filtra los puntos por ejercicio', async () => {
    const deportista = Deportista.crear({
      id: 5,
      usuarioId: 50,
      entrenadorId: 7,
      nombre: 'Deportista',
      email: 'deportista@example.com',
    });
    const ejercicio = Ejercicio.crear({
      id: 1,
      nombre: 'Sentadilla',
      grupoMuscular: 'Piernas',
    });
    const ejercicioPlanificado = EjercicioPlanificado.crear({
      ejercicioId: 1,
      ejercicioNombre: 'Sentadilla',
      dia: 'Día 1',
      series: 3,
      repeticiones: 10,
      cargaObjetivo: 20,
      orden: 1,
    });
    const adaptacion = AdaptacionIndividual.crear({
      id: 30,
      rutinaBaseId: 10,
      rutinaNombre: 'Fuerza',
      deportistaId: 5,
      entrenadorId: 7,
      ejercicios: [ejercicioPlanificado],
    });
    const entrenamiento = EntrenamientoRealizado.registrar({
      id: 40,
      deportistaId: 5,
      entrenadorId: 7,
      rutinaId: 10,
      rutinaNombre: 'Fuerza',
      fecha: '2026-12-01T10:00:00.000Z',
      registros: [
        RegistroEjercicio.crear({
          ejercicioId: 1,
          ejercicioNombre: 'Sentadilla',
          seriesRealizadas: 3,
          repeticionesRealizadas: 10,
          cargaUtilizada: 25,
          unidadCarga: 'kg',
        }),
      ],
    });

    deportistaRepo.findById.mockResolvedValue(deportista);
    ejercicioRepo.findAll.mockResolvedValue([ejercicio]);
    entrenamientoRepo.findHistorialByDeportistaId.mockResolvedValue([entrenamiento]);
    rutinaRepo.findAdaptacionesByDeportistaId.mockResolvedValue([adaptacion]);

    const resultado = await queryService.consultarEvolucion(
      5,
      { id: 50, rol: 'DEPORTISTA' },
      999,
    );

    expect(resultado.total_sesiones).toBe(1);
    expect(resultado.volumen_por_categoria).toEqual([
      {
        categoria: 'Piernas',
        volumen_total: 750,
        carga_maxima: 25,
        series_totales: 3,
        repeticiones_totales: 30,
      },
    ]);
    expect(resultado.series_temporales).toEqual([]);
  });

  it('devuelve una evolución vacía cuando no hay rutina activa', async () => {
    deportistaRepo.findById.mockResolvedValue(
      Deportista.crear({
        id: 5,
        usuarioId: 50,
        entrenadorId: 7,
        nombre: 'Deportista',
        email: 'deportista@example.com',
      }),
    );
    entrenamientoRepo.findHistorialByDeportistaId.mockResolvedValue([]);
    rutinaRepo.findAdaptacionesByDeportistaId.mockResolvedValue([]);

    const resultado = await queryService.consultarEvolucion(5, {
      id: 50,
      rol: 'DEPORTISTA',
    });

    expect(resultado).toEqual({
      deportista_id: 5,
      total_sesiones: 0,
      rutina_vigente: null,
      volumen_por_categoria: [],
      series_temporales: [],
    });
    expect(ejercicioRepo.findAll).not.toHaveBeenCalled();
  });
});
