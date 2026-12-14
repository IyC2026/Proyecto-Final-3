import { IUsuarioRepository, Usuario } from '../../../contexts/acceso-usuarios/domain/usuario.domain';
import { EntrenadorResolverHelper } from './entrenador-resolver.helper';

describe('EntrenadorResolverHelper', () => {
  let usuarioRepo: jest.Mocked<IUsuarioRepository>;

  beforeEach(() => {
    usuarioRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByRol: jest.fn(),
      save: jest.fn(),
      findAll: jest.fn(),
    };
  });

  it('returns the actor id for a personal trainer', async () => {
    await expect(
      EntrenadorResolverHelper.resolverEntrenadorId(12, 'PERSONAL_TRAINER', usuarioRepo),
    ).resolves.toBe(12);
    expect(usuarioRepo.findByRol).not.toHaveBeenCalled();
  });

  it('uses the first trainer id for an admin when available', async () => {
    usuarioRepo.findByRol.mockResolvedValue([
      Usuario.crear({
        id: 21,
        nombre: 'Trainer',
        email: 'trainer@example.com',
        passwordHash: 'hash',
        rol: 'PERSONAL_TRAINER',
      }),
    ]);

    await expect(
      EntrenadorResolverHelper.resolverEntrenadorId(1, 'ADMIN', usuarioRepo),
    ).resolves.toBe(21);
  });

  it('falls back to the admin id when there are no trainers', async () => {
    usuarioRepo.findByRol.mockResolvedValue([]);

    await expect(
      EntrenadorResolverHelper.resolverEntrenadorId(1, 'ADMIN', usuarioRepo),
    ).resolves.toBe(1);
  });
});
