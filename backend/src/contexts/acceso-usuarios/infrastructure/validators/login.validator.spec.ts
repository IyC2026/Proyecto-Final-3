import { UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LoginValidator } from './login.validator';

describe('LoginValidator', () => {
  let dataSource: DataSource;
  let query: jest.SpyInstance;

  beforeEach(() => {
    dataSource = new DataSource({ type: 'sqlite', database: ':memory:' });
    query = jest.spyOn(dataSource, 'query');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('rejects a deportista when the associated trainer is inactive', async () => {
    query.mockResolvedValue([{ entrenador_activo: 0 }]);
    const validator = new LoginValidator(dataSource);

    await expect(validator.validarEntrenadorActivo(15)).rejects.toThrow(UnauthorizedException);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('FROM deportistas'), [15]);
  });

  it('allows active trainers and deportistas without an associated trainer row', async () => {
    const validator = new LoginValidator(dataSource);
    query.mockResolvedValueOnce([{ entrenador_activo: 1 }]);
    await expect(validator.validarEntrenadorActivo(15)).resolves.toBeUndefined();

    query.mockResolvedValueOnce([]);
    await expect(validator.validarEntrenadorActivo(16)).resolves.toBeUndefined();
  });
});
