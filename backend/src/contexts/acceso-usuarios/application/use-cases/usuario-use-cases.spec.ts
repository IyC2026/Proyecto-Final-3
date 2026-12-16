import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { IUsuarioRepository, Usuario } from '../../domain/usuario.domain';
import { ActualizarUsuarioUseCase } from './actualizar-usuario.use-case';
import { PausarUsuarioUseCase } from './pausar-usuario.use-case';
import { ReactivarUsuarioUseCase } from './reactivar-usuario.use-case';
import { UsuarioValidator } from '../../infrastructure/validators/usuario.validator';

describe('access-user use cases', () => {
  let usuarioRepo: jest.Mocked<IUsuarioRepository>;

  const crearUsuario = (id = 4) =>
    Usuario.crear({
      id,
      nombre: 'Ana',
      email: 'ana@example.com',
      passwordHash: 'hash',
      rol: 'PERSONAL_TRAINER',
      activo: false,
    });

  beforeEach(() => {
    usuarioRepo = {
      findByEmail: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findByRol: jest.fn(),
      save: jest.fn(async (usuario) => usuario),
      findAll: jest.fn(),
    };
  });

  it('updates optional profile fields and hashes a supplied password', async () => {
    const usuario = crearUsuario();
    usuarioRepo.findById.mockResolvedValue(usuario);
    const useCase = new ActualizarUsuarioUseCase(
      usuarioRepo,
      new UsuarioValidator(usuarioRepo),
    );

    await useCase.execute(4, {
      nombre: 'Ana María',
      email: 'ana.maria@example.com',
      password: 'secret123',
    });

    expect(usuarioRepo.findByEmail).toHaveBeenCalledWith('ana.maria@example.com');
    expect(usuario.nombre).toBe('Ana María');
    expect(usuario.email).toBe('ana.maria@example.com');
    expect(usuario.passwordHash).not.toBe('hash');
  });

  it('updates without invoking email or password handling when omitted', async () => {
    const usuario = crearUsuario();
    usuarioRepo.findById.mockResolvedValue(usuario);
    const useCase = new ActualizarUsuarioUseCase(
      usuarioRepo,
      new UsuarioValidator(usuarioRepo),
    );

    await useCase.execute(4, {});

    expect(usuarioRepo.findByEmail).not.toHaveBeenCalled();
    expect(usuario.passwordHash).toBe('hash');
  });

  it('rejects updating a missing user', async () => {
    usuarioRepo.findById.mockResolvedValue(null);
    const useCase = new ActualizarUsuarioUseCase(
      usuarioRepo,
      new UsuarioValidator(usuarioRepo),
    );

    await expect(useCase.execute(4, {})).rejects.toThrow(EntityNotFoundDomainException);
  });

  it('rejects pausing a missing user or the actor own account', async () => {
    const useCase = new PausarUsuarioUseCase(usuarioRepo);
    usuarioRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute(4, { id: 1, rol: 'ADMIN' })).rejects.toThrow(
      EntityNotFoundDomainException,
    );

    usuarioRepo.findById.mockResolvedValue(crearUsuario());
    await expect(useCase.execute(4, { id: 4, rol: 'ADMIN' })).rejects.toThrow(
      BusinessRuleViolationException,
    );
  });

  it('pauses another user and persists the change', async () => {
    const usuario = crearUsuario();
    usuarioRepo.findById.mockResolvedValue(usuario);

    await new PausarUsuarioUseCase(usuarioRepo).execute(4, {
      id: 1,
      rol: 'ADMIN',
    });

    expect(usuario.activo).toBe(false);
    expect(usuarioRepo.save).toHaveBeenCalledWith(usuario);
  });

  it('reactivates an existing user and reports missing users', async () => {
    const useCase = new ReactivarUsuarioUseCase(usuarioRepo);
    usuarioRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute(4)).rejects.toThrow(EntityNotFoundDomainException);

    const usuario = crearUsuario();
    usuarioRepo.findById.mockResolvedValue(usuario);
    await useCase.execute(4);

    expect(usuario.activo).toBe(true);
    expect(usuarioRepo.save).toHaveBeenCalledWith(usuario);
  });
});
