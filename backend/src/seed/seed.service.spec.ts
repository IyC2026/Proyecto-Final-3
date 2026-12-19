import {
  CategoriaEjercicio,
  ICategoriaEjercicioRepository,
  IEjercicioRepository,
} from '../contexts/catalogo-ejercicios/domain/ejercicio.domain';
import { IUsuarioRepository } from '../contexts/acceso-usuarios/domain/usuario.domain';
import { IDeportistaRepository } from '../contexts/gestion-deportistas/domain/deportista.domain';
import {
  IHorarioRepository,
  IReservaTurnoRepository,
} from '../contexts/gestion-horarios/domain/horario.domain';
import { IRutinaRepository } from '../contexts/planificacion-rutinas/domain/rutina.domain';
import { IEntrenamientoRepository } from '../contexts/seguimiento-entrenamiento/domain/entrenamiento.domain';
import { SeedService } from './seed.service';

describe('SeedService', () => {
  it('does not reinsert an existing inactive base category', async () => {
    const categoriaRepo: jest.Mocked<ICategoriaEjercicioRepository> = {
      findAll: jest
        .fn()
        .mockResolvedValue([CategoriaEjercicio.crear({ id: 1, nombre: 'Tríceps', activo: false })]),
      findById: jest.fn(),
      findByNombre: jest.fn(),
      save: jest.fn(async (categoria) => categoria),
    };
    const ejercicioRepo: jest.Mocked<IEjercicioRepository> = {
      findById: jest.fn(),
      findByIds: jest.fn(),
      findAll: jest.fn().mockResolvedValue([]),
      save: jest.fn(),
    };
    const usuarioRepo = {
      findByEmail: jest.fn().mockResolvedValue({ id: 1 }),
    } as unknown as IUsuarioRepository;
    const horarioRepo = {
      findByEntrenadorId: jest.fn().mockResolvedValue([{}]),
    } as unknown as IHorarioRepository;
    const service = new SeedService(
      usuarioRepo,
      {} as IDeportistaRepository,
      ejercicioRepo,
      categoriaRepo,
      {} as IRutinaRepository,
      {} as IEntrenamientoRepository,
      horarioRepo,
      {} as IReservaTurnoRepository,
    );

    await service.onModuleInit();

    expect(categoriaRepo.findAll).toHaveBeenCalledWith(true);
    expect(categoriaRepo.save).not.toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'Tríceps' }),
    );
  });
});
