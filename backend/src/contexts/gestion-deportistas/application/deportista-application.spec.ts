import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../shared/domain/exceptions/domain.exception';
import { IUsuarioRepository, Usuario } from '../../acceso-usuarios/domain/usuario.domain';
import {
  Deportista,
  IDeportistaRepository,
} from '../domain/deportista.domain';
import { DeportistaQueryService } from './queries/deportista-query.service';
import { ActualizarDeportistaUseCase } from './use-cases/actualizar-deportista.use-case';
import { CambiarPasswordDeportistaUseCase } from './use-cases/cambiar-password-deportista.use-case';
import { ReactivarDeportistaUseCase } from './use-cases/reactivar-deportista.use-case';

describe('deportista application behavior', () => {
  let deportistaRepo: jest.Mocked<IDeportistaRepository>;
  let usuarioRepo: jest.Mocked<IUsuarioRepository>;

  const crearDeportista = (id = 10, entrenadorId = 30) =>
    Deportista.crear({
      id,
      usuarioId: 20,
      entrenadorId,
      nombre: 'Deportista',
      email: 'deportista@example.com',
      activo: false,
    });

  const crearUsuario = () =>
    Usuario.crear({
      id: 20,
      nombre: 'Deportista',
      email: 'deportista@example.com',
      passwordHash: 'old-hash',
      rol: 'DEPORTISTA',
      activo: false,
    });

  beforeEach(() => {
    deportistaRepo = {
      findById: jest.fn(),
      findByUsuarioId: jest.fn(),
      findByEntrenadorId: jest.fn().mockResolvedValue([]),
      findAll: jest.fn().mockResolvedValue([]),
      save: jest.fn(async (deportista) => deportista),
    };
    usuarioRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByRol: jest.fn(),
      save: jest.fn(async (usuario) => usuario),
      findAll: jest.fn(),
    };
  });

  it('lists athletes by actor role and resolves or rejects individual profiles', async () => {
    const queries = new DeportistaQueryService(deportistaRepo);
    await queries.listarPorEntrenador({ id: 1, rol: 'ADMIN' });
    await queries.listarPorEntrenador({ id: 30, rol: 'PERSONAL_TRAINER' }, true);
    expect(deportistaRepo.findAll).toHaveBeenCalledWith(false);
    expect(deportistaRepo.findByEntrenadorId).toHaveBeenCalledWith(30, true);

    deportistaRepo.findByUsuarioId.mockResolvedValue(null);
    await expect(queries.obtenerMiPerfil({ id: 20, rol: 'DEPORTISTA' })).rejects.toThrow(
      EntityNotFoundDomainException,
    );
    deportistaRepo.findByUsuarioId.mockResolvedValue(crearDeportista());
    await expect(
      queries.obtenerMiPerfil({ id: 20, rol: 'DEPORTISTA' }),
    ).resolves.toMatchObject({ id: 10 });

    deportistaRepo.findById.mockResolvedValue(null);
    await expect(
      queries.obtenerPorId(10, { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(EntityNotFoundDomainException);
    deportistaRepo.findById.mockResolvedValue(crearDeportista());
    await expect(
      queries.obtenerPorId(10, { id: 31, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(ForbiddenDomainException);
    await expect(
      queries.obtenerPorId(10, { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).resolves.toMatchObject({ id: 10 });
  });

  it('updates only an existing athlete managed by the actor', async () => {
    const useCase = new ActualizarDeportistaUseCase(deportistaRepo);
    deportistaRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(10, {}, { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    deportistaRepo.findById.mockResolvedValue(crearDeportista());
    await expect(
      useCase.execute(10, {}, { id: 31, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(ForbiddenDomainException);
    const deportista = crearDeportista();
    deportistaRepo.findById.mockResolvedValue(deportista);
    await useCase.execute(10, { nombre: 'Nuevo nombre' }, { id: 30, rol: 'PERSONAL_TRAINER' });
    expect(deportista.nombre).toBe('Nuevo nombre');
    expect(deportistaRepo.save).toHaveBeenCalledWith(deportista);
  });

  it('changes the linked user password and reports missing records', async () => {
    const useCase = new CambiarPasswordDeportistaUseCase(deportistaRepo, usuarioRepo);
    deportistaRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(10, 'new-password', { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    deportistaRepo.findById.mockResolvedValue(crearDeportista());
    usuarioRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(10, 'new-password', { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    const usuario = crearUsuario();
    usuarioRepo.findById.mockResolvedValue(usuario);
    await expect(
      useCase.execute(10, 'new-password', { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).resolves.toEqual({ updated: true });
    expect(usuario.passwordHash).not.toBe('old-hash');
    expect(usuarioRepo.save).toHaveBeenCalledWith(usuario);
  });

  it('reactivates an athlete and reactivates the linked user only when present', async () => {
    const useCase = new ReactivarDeportistaUseCase(deportistaRepo, usuarioRepo);
    deportistaRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute(10, { id: 30, rol: 'PERSONAL_TRAINER' }),
    ).rejects.toThrow(EntityNotFoundDomainException);

    const deportista = crearDeportista();
    deportistaRepo.findById.mockResolvedValue(deportista);
    usuarioRepo.findById.mockResolvedValue(null);
    await useCase.execute(10, { id: 30, rol: 'PERSONAL_TRAINER' });
    expect(deportista.activo).toBe(true);
    expect(usuarioRepo.save).not.toHaveBeenCalled();

    const usuario = crearUsuario();
    usuarioRepo.findById.mockResolvedValue(usuario);
    await useCase.execute(10, { id: 30, rol: 'PERSONAL_TRAINER' });
    expect(usuario.activo).toBe(true);
    expect(usuarioRepo.save).toHaveBeenCalledWith(usuario);
  });
});
