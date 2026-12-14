import { EntityNotFoundDomainException } from '../../../shared/domain/exceptions/domain.exception';
import {
  CategoriaEjercicio,
  Ejercicio,
  ICategoriaEjercicioRepository,
  IEjercicioRepository,
} from '../domain/ejercicio.domain';
import { EjercicioValidator } from '../infrastructure/validators/ejercicio.validator';
import { EjercicioQueryService } from './queries/ejercicio-query.service';
import { ActualizarEjercicioUseCase } from './use-cases/actualizar-ejercicio.use-case';
import { EliminarCategoriaUseCase } from './use-cases/eliminar-categoria.use-case';
import { ReactivarCategoriaUseCase } from './use-cases/reactivar-categoria.use-case';
import { EliminarEjercicioUseCase } from './use-cases/eliminar-ejercicio.use-case';
import { ReactivarEjercicioUseCase } from './use-cases/reactivar-ejercicio.use-case';

describe('exercise catalog branch cases', () => {
  let ejercicioRepo: jest.Mocked<IEjercicioRepository>;
  let categoriaRepo: jest.Mocked<ICategoriaEjercicioRepository>;

  const crearEjercicio = () =>
    Ejercicio.crear({
      id: 8,
      nombre: 'Sentadilla',
      descripcion: 'Descripción',
      grupoMuscular: 'Piernas',
      activo: false,
    });

  const crearCategoria = () =>
    CategoriaEjercicio.crear({ id: 3, nombre: 'Piernas', activo: false });

  beforeEach(() => {
    ejercicioRepo = {
      findById: jest.fn(),
      findByIds: jest.fn(),
      findAll: jest.fn().mockResolvedValue([]),
      save: jest.fn(async (ejercicio) => ejercicio),
    };
    categoriaRepo = {
      findAll: jest.fn().mockResolvedValue([]),
      findById: jest.fn(),
      findByNombre: jest.fn(),
      save: jest.fn(async (categoria) => categoria),
    };
  });

  it('passes active/inactive options through catalog queries and handles missing exercises', async () => {
    const queries = new EjercicioQueryService(ejercicioRepo, categoriaRepo);

    await queries.listar();
    await queries.listar(true);
    await queries.listarCategorias();
    await queries.listarCategorias(true);

    expect(ejercicioRepo.findAll).toHaveBeenNthCalledWith(1, false);
    expect(ejercicioRepo.findAll).toHaveBeenNthCalledWith(2, true);
    expect(categoriaRepo.findAll).toHaveBeenNthCalledWith(1, false);
    expect(categoriaRepo.findAll).toHaveBeenNthCalledWith(2, true);

    ejercicioRepo.findById.mockResolvedValue(null);
    await expect(queries.obtener(8)).rejects.toThrow(EntityNotFoundDomainException);
    ejercicioRepo.findById.mockResolvedValue(crearEjercicio());
    await expect(queries.obtener(8)).resolves.toMatchObject({ id: 8 });
  });

  it('updates an exercise with or without a category and rejects missing exercises', async () => {
    const useCase = new ActualizarEjercicioUseCase(
      ejercicioRepo,
      new EjercicioValidator(categoriaRepo),
    );
    ejercicioRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute(8, {})).rejects.toThrow(EntityNotFoundDomainException);

    const ejercicio = crearEjercicio();
    ejercicioRepo.findById.mockResolvedValue(ejercicio);
    await useCase.execute(8, {});
    expect(categoriaRepo.findByNombre).not.toHaveBeenCalled();

    categoriaRepo.findByNombre.mockResolvedValue(
      CategoriaEjercicio.crear({ id: 3, nombre: ' Piernas ' }),
    );
    await useCase.execute(8, { grupo_muscular: ' Piernas ' });
    expect(ejercicio.grupoMuscular).toBe('Piernas');
    expect(categoriaRepo.findByNombre).toHaveBeenCalledWith('Piernas');
  });

  it('deletes and reactivates categories, with not-found behavior', async () => {
    const eliminar = new EliminarCategoriaUseCase(categoriaRepo);
    const reactivar = new ReactivarCategoriaUseCase(categoriaRepo);

    categoriaRepo.findById.mockResolvedValue(null);
    await expect(eliminar.execute(3)).rejects.toThrow(EntityNotFoundDomainException);
    await expect(reactivar.execute(3)).rejects.toThrow(EntityNotFoundDomainException);

    const categoria = crearCategoria();
    categoriaRepo.findById.mockResolvedValue(categoria);
    await eliminar.execute(3);
    expect(categoria.activo).toBe(false);
    await reactivar.execute(3);
    expect(categoria.activo).toBe(true);
    expect(categoriaRepo.save).toHaveBeenCalledTimes(2);
  });

  it('deletes and reactivates exercises, with not-found behavior', async () => {
    const eliminar = new EliminarEjercicioUseCase(ejercicioRepo);
    const reactivar = new ReactivarEjercicioUseCase(ejercicioRepo);

    ejercicioRepo.findById.mockResolvedValue(null);
    await expect(eliminar.execute(8)).rejects.toThrow(EntityNotFoundDomainException);
    await expect(reactivar.execute(8)).rejects.toThrow(EntityNotFoundDomainException);

    const ejercicio = crearEjercicio();
    ejercicioRepo.findById.mockResolvedValue(ejercicio);
    await eliminar.execute(8);
    expect(ejercicio.activo).toBe(false);
    await reactivar.execute(8);
    expect(ejercicio.activo).toBe(true);
    expect(ejercicioRepo.save).toHaveBeenCalledTimes(2);
  });
});
