import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

describe('Integración E2E — Contratos API y Reglas R1–R19', () => {
  let app: INestApplication;
  let baseUrl: string;
  let trainer1Token: string;
  let trainer2Token: string;
  let dep1Token: string;

  async function api(
    method: string,
    path: string,
    token?: string,
    body?: unknown,
  ): Promise<{ status: number; data: any }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  }

  beforeAll(async () => {
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_SQLITE_PATH = ':memory:';
    process.env.DISABLE_SEED = 'false';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.listen(0);
    const address = app.getHttpServer().address();
    baseUrl = `http://127.0.0.1:${address.port}/api`;

    const loginT1 = await api('POST', '/auth/login', undefined, {
      email: 'trainer@gym.com',
      password: '123456',
    });
    trainer1Token = loginT1.data.access_token;

    await api('POST', '/auth/register', undefined, {
      nombre: 'Prof. Otro Trainer',
      email: 'trainer2@gym.com',
      password: '123456',
      rol: 'PERSONAL_TRAINER',
    });
    const loginT2 = await api('POST', '/auth/login', undefined, {
      email: 'trainer2@gym.com',
      password: '123456',
    });
    trainer2Token = loginT2.data.access_token;

    const loginD1 = await api('POST', '/auth/login', undefined, {
      email: 'deportista@gym.com',
      password: '123456',
    });
    dep1Token = loginD1.data.access_token;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('R15: rechaza requests sin token con 401', async () => {
    const res = await api('GET', '/alumnos');
    expect(res.status).toBe(401);
  });

  it('R1, R2, R3: aísla acceso entre entrenadores y entre deportistas (403)', async () => {
    const alumnosT1 = await api('GET', '/alumnos', trainer1Token);
    expect(alumnosT1.status).toBe(200);
    const dep1Id = alumnosT1.data[0].id;

    // Trainer 2 no puede ver historial ni editar deportista de Trainer 1 (R2)
    const histT2 = await api('GET', `/entrenamientos/deportista/${dep1Id}/historial`, trainer2Token);
    expect(histT2.status).toBe(403);

    // Trainer 1 crea segundo deportista D2
    const crearD2 = await api('POST', '/alumnos', trainer1Token, {
      nombre: 'Mateo Díaz',
      email: 'mateo@gym.com',
      objetivo: 'Resistencia',
    });
    expect(crearD2.status).toBe(201);
    const dep2Id = crearD2.data.id;

    // Email duplicado devuelve 409 (R1)
    const dup = await api('POST', '/alumnos', trainer1Token, {
      nombre: 'Mateo Duplicado',
      email: 'mateo@gym.com',
      objetivo: 'Otro',
    });
    expect(dup.status).toBe(409);

    // Deportista 1 NO puede consultar historial ni rutinas de Deportista 2 (R3)
    const rutinasAjeno = await api('GET', `/rutinas/deportista/${dep2Id}`, dep1Token);
    expect(rutinasAjeno.status).toBe(403);
    const histAjeno = await api('GET', `/entrenamientos/deportista/${dep2Id}/historial`, dep1Token);
    expect(histAjeno.status).toBe(403);

    // Deportista NO puede iniciar ni registrar entrenamientos (R18)
    const depIntentaRegistrar = await api('POST', '/entrenamientos', dep1Token, {
      deportista_id: dep1Id,
      fecha: new Date().toISOString(),
      registros: [{ ejercicio_id: 1, series_realizadas: 3, repeticiones_realizadas: 10, carga_utilizada: 40 }],
    });
    expect(depIntentaRegistrar.status).toBe(403);
  });

  it('R4, R5, R6, R17, R19: valida invariantes de rutina y permite editar ejercicios', async () => {
    const ejs = await api('GET', '/ejercicios', trainer1Token);
    expect(ejs.status).toBe(200);
    const ejId = ejs.data[0].id;

    // Modificar ejercicio (Objetivo verificable)
    const updEj = await api('PUT', `/ejercicios/${ejId}`, trainer1Token, {
      descripcion: 'Sentadilla libre profunda revisada',
    });
    expect(updEj.status).toBe(200);
    expect(updEj.data.descripcion).toBe('Sentadilla libre profunda revisada');

    // Rutina sin ejercicios -> 422 (R4)
    const sinEj = await api('POST', '/rutinas', trainer1Token, {
      nombre: 'Vacía',
      ejercicios: [],
    });
    expect(sinEj.status).toBe(422);

    // Series <= 0 -> 422 (R6)
    const seriesCero = await api('POST', '/rutinas', trainer1Token, {
      nombre: 'Series malas',
      ejercicios: [{ ejercicio_id: ejId, series: 0, repeticiones: 8, carga_objetivo: 50, orden: 1 }],
    });
    expect(seriesCero.status).toBe(422);

    // Carga negativa -> 422 (R17)
    const cargaNeg = await api('POST', '/rutinas', trainer1Token, {
      nombre: 'Carga mala',
      ejercicios: [{ ejercicio_id: ejId, series: 3, repeticiones: 8, carga_objetivo: -10, orden: 1 }],
    });
    expect(cargaNeg.status).toBe(422);

    // Ejercicio inexistente -> 422 (R5)
    const ejInexistente = await api('POST', '/rutinas', trainer1Token, {
      nombre: 'Ej inexistente',
      ejercicios: [{ ejercicio_id: 9999, series: 3, repeticiones: 8, carga_objetivo: 20, orden: 1 }],
    });
    expect(ejInexistente.status).toBe(422);
  });

  it('R8, R9, R10, R13, R14, R16: adaptación aislada, sesión EN_PROGRESO vs REALIZADO, historial inmutable y desvinculación', async () => {
    const alumnos = (await api('GET', '/alumnos', trainer1Token)).data;
    const dep1 = alumnos.find((a: any) => a.email === 'deportista@gym.com');
    const dep2 = alumnos.find((a: any) => a.email === 'mateo@gym.com');
    const ejs = (await api('GET', '/ejercicios', trainer1Token)).data;
    const rutinas = (await api('GET', '/rutinas', trainer1Token)).data;
    const rutinaBase = rutinas[0];

    // Adaptar rutina base para dep2 con carga 80kg (R8, R9, R10)
    const adaptD2 = await api('POST', `/rutinas/${rutinaBase.id}/adaptar`, trainer1Token, {
      deportista_id: dep2.id,
      notas: 'Carga avanzada Mateo',
      ejercicios: [
        {
          ejercicio_id: ejs[0].id,
          series: 5,
          repeticiones: 5,
          carga_objetivo: 80,
          unidad_carga: 'kg',
          orden: 1,
        },
      ],
    });
    expect(adaptD2.status).toBe(201);

    // Rutina base sigue intacta (60kg)
    const rutinasDespues = (await api('GET', '/rutinas', trainer1Token)).data;
    const mismaBase = rutinasDespues.find((r: any) => r.id === rutinaBase.id);
    expect(mismaBase.ejercicios[0].carga_objetivo).toBe(60);

    // R14: Iniciar entrenamiento EN_PROGRESO NO debe aparecer en historial todavía
    const histAntes = (await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)).data;
    expect(histAntes).toHaveLength(0);

    const iniciada = await api('POST', '/entrenamientos/iniciar', trainer1Token, {
      deportista_id: dep2.id,
      rutina_id: rutinaBase.id,
      observaciones: 'Arrancando sesión',
    });
    expect(iniciada.status).toBe(201);
    expect(iniciada.data.estado).toBe('EN_PROGRESO');

    const histMientras = (await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)).data;
    expect(histMientras).toHaveLength(0);

    // Finalizar sesión -> ahora SÍ entra al historial (R7, R12, R14)
    const finalizada = await api('POST', `/entrenamientos/${iniciada.data.id}/finalizar`, trainer1Token, {
      observaciones: 'Sesión terminada ok',
      registros: [
        {
          ejercicio_id: ejs[0].id,
          series_realizadas: 5,
          repeticiones_realizadas: 5,
          carga_utilizada: 82.5,
          carga_objetivo_planificada: 80,
          unidad_carga: 'kg',
          molestias: 'Ninguna',
        },
      ],
    });
    expect(finalizada.status).toBe(201);
    expect(finalizada.data.estado).toBe('REALIZADO');

    const histDespues = (await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)).data;
    expect(histDespues).toHaveLength(1);
    expect(histDespues[0].registros[0].carga_utilizada).toBe(82.5);
    expect(histDespues[0].registros[0].carga_objetivo_planificada).toBe(80);

    // R13: Modificar rutina base no altera el historial pasado
    await api('PUT', `/rutinas/${rutinaBase.id}`, trainer1Token, {
      nombre: 'Fuerza Renombrada',
      descripcion: 'Nueva descripción',
      ejercicios: [
        {
          ejercicio_id: ejs[0].id,
          series: 3,
          repeticiones: 12,
          carga_objetivo: 40,
          unidad_carga: 'kg',
          orden: 1,
        },
      ],
    });
    const histTrasCambioRutina = (
      await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)
    ).data;
    expect(histTrasCambioRutina[0].rutina_nombre).toBe('Fuerza Full Body A');
    expect(histTrasCambioRutina[0].registros[0].carga_utilizada).toBe(82.5);

    // R16: Desvincular alumno NO elimina su historial
    const desv = await api('PATCH', `/alumnos/${dep2.id}/desvincular`, trainer1Token);
    expect(desv.status).toBe(200);
    expect(desv.data.activo).toBe(false);

    const histTrasDesv = (
      await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)
    ).data;
    expect(histTrasDesv).toHaveLength(1);

    // Deportista 1 sigue viendo su propio historial (R3)
    const miHistD1 = await api('GET', `/entrenamientos/deportista/${dep1.id}/historial`, dep1Token);
    expect(miHistD1.status).toBe(200);
    expect(miHistD1.data.length).toBeGreaterThanOrEqual(2);
  });
});
