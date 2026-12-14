import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { buildDatabaseConfig } from './app.module';

const DB_ENV_KEYS = [
  'DB_TYPE',
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
  'DB_SQLITE_PATH',
] as const;

describe('buildDatabaseConfig', () => {
  let originalValues: Partial<Record<(typeof DB_ENV_KEYS)[number], string>>;
  let originalCwd: string;

  beforeEach(() => {
    originalCwd = process.cwd();
    originalValues = Object.fromEntries(
      DB_ENV_KEYS.map((key) => [key, process.env[key]]),
    );
    DB_ENV_KEYS.forEach((key) => delete process.env[key]);
  });

  afterEach(() => {
    process.chdir(originalCwd);
    DB_ENV_KEYS.forEach((key) => {
      const value = originalValues[key];
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    });
  });

  it('uses the MySQL environment configuration', () => {
    process.env.DB_TYPE = 'mysql';
    process.env.DB_HOST = 'db.test';
    process.env.DB_PORT = '3310';
    process.env.DB_USERNAME = 'app';
    process.env.DB_PASSWORD = 'password';
    process.env.DB_DATABASE = 'training';

    expect(buildDatabaseConfig()).toEqual({
      type: 'mysql',
      host: 'db.test',
      port: 3310,
      username: 'app',
      password: 'password',
      database: 'training',
      autoLoadEntities: true,
      synchronize: true,
      extra: { allowPublicKeyRetrieval: true },
    });
  });

  it('applies MySQL defaults when connection variables are absent', () => {
    process.env.DB_TYPE = 'mysql';

    expect(buildDatabaseConfig()).toMatchObject({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: 'rootpassword',
      database: 'entrenamiento_mvp',
    });
  });

  it('uses an in-memory SQLite database without creating a directory', () => {
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_SQLITE_PATH = ':memory:';

    expect(buildDatabaseConfig()).toMatchObject({
      type: 'sqlite',
      database: ':memory:',
    });
  });

  it('uses the default SQLite path and creates its directory when missing', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'backend-db-config-'));
    process.chdir(tempDir);

    try {
      expect(buildDatabaseConfig()).toMatchObject({
        type: 'sqlite',
        database: 'data/entrenamiento.sqlite',
      });
      expect(fs.existsSync(path.join(tempDir, 'data'))).toBe(true);
    } finally {
      process.chdir(originalCwd);
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('does not recreate an existing SQLite data directory', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'backend-db-config-'));
    const dataDir = path.join(tempDir, 'existing');
    fs.mkdirSync(dataDir);
    process.env.DB_SQLITE_PATH = path.join(dataDir, 'database.sqlite');

    expect(buildDatabaseConfig()).toMatchObject({
      type: 'sqlite',
      database: path.join(dataDir, 'database.sqlite'),
    });

    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});
