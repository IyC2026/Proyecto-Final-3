import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

describe('Integración E2E — Contratos API y Reglas R1–R19', () => {
  let app: INestApplication;
  let baseUrl: string;
  let adminToken: string;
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

    const loginAdmin = await api('POST', '/auth/login', undefined, {
      email: 'admin@gym.com',
      password: '123456',
    });
    adminToken = loginAdmin.data.access_token;

    const loginT1 = await api('POST', '/auth/login', undefined, {
      email: 'trainer@gym.com',
      password: '123456',
    });
    trainer1Token = loginT1.data.access_token;

    await api('POST', '/auth/register', adminToken, {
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

  it('R15: rechaza requests sin token con 401 y bloquea registro público', async () => {
    const res = await api('GET', '/deportistas');
    expect(res.status).toBe(401);

    const regPublico = await api('POST', '/auth/register', undefined, {
      nombre: 'Intruso',
      email: 'intruso@gym.com',
      password: '123456',
      rol: 'DEPORTISTA',
    });
    expect(regPublico.status).toBe(401);

    const regTrainer = await api('POST', '/auth/register', trainer1Token, {
      nombre: 'Otro',
      email: 'otro@gym.com',
      password: '123456',
      rol: 'DEPORTISTA',
    });
    expect(regTrainer.status).toBe(403);
  });

  it('Admin gestiona al entrenador: pausar por falta de pago bloquea al entrenador y sus deportistas, y reactivar restaura acceso', async () => {
    const entrenadores = await api('GET', '/auth/entrenadores', adminToken);
    expect(entrenadores.status).toBe(200);
    const trainerPrincipal = entrenadores.data.find((u: any) => u.email === 'trainer@gym.com');
    expect(trainerPrincipal).toBeDefined();

    const pausa = await api('PATCH', `/auth/usuarios/${trainerPrincipal.id}/pausar`, adminToken);
    expect(pausa.status).toBe(200);
    expect(pausa.data.activo).toBe(false);

    const loginTrainerPausado = await api('POST', '/auth/login', undefined, {
      email: 'trainer@gym.com',
      password: '123456',
    });
    expect(loginTrainerPausado.status).toBe(401);

    const loginDepPausado = await api('POST', '/auth/login', undefined, {
      email: 'deportista@gym.com',
      password: '123456',
    });
    expect(loginDepPausado.status).toBe(401);

    const reactivar = await api('PATCH', `/auth/usuarios/${trainerPrincipal.id}/reactivar`, adminToken);
    expect(reactivar.status).toBe(200);
    expect(reactivar.data.activo).toBe(true);

    const loginTrainerOk = await api('POST', '/auth/login', undefined, {
      email: 'trainer@gym.com',
      password: '123456',
    });
    expect(loginTrainerOk.status).toBe(200);

    const loginDepOk = await api('POST', '/auth/login', undefined, {
      email: 'deportista@gym.com',
      password: '123456',
    });
    expect(loginDepOk.status).toBe(200);
  });

  it('R1, R2, R3: aísla acceso entre entrenadores y entre deportistas (403)', async () => {
    const deportistasT1 = await api('GET', '/deportistas', trainer1Token);
    expect(deportistasT1.status).toBe(200);
    const dep1Id = deportistasT1.data[0].id;

    // Trainer 2 no puede ver historial ni editar deportista de Trainer 1 (R2)
    const histT2 = await api('GET', `/entrenamientos/deportista/${dep1Id}/historial`, trainer2Token);
    expect(histT2.status).toBe(403);

    // Trainer 1 crea segundo deportista D2
    const crearD2 = await api('POST', '/deportistas', trainer1Token, {
      nombre: 'Mateo Díaz',
      email: 'mateo@gym.com',
      objetivo: 'Resistencia',
    });
    expect(crearD2.status).toBe(201);
    const dep2Id = crearD2.data.id;

    // Email duplicado devuelve 409 (R1)
    const dup = await api('POST', '/deportistas', trainer1Token, {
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

    // Categorías de ejercicios desplegables: listar, crear nueva, rechazar duplicada y rechazar categoría inexistente
    const cats = await api('GET', '/ejercicios/categorias', trainer1Token);
    expect(cats.status).toBe(200);
    expect(cats.data.length).toBeGreaterThanOrEqual(10);

    const nuevaCat = await api('POST', '/ejercicios/categorias', trainer1Token, {
      nombre: 'Pliometría',
    });
    expect(nuevaCat.status).toBe(201);
    expect(nuevaCat.data.nombre).toBe('Pliometría');

    const catDuplicada = await api('POST', '/ejercicios/categorias', trainer1Token, {
      nombre: 'pliometría',
    });
    expect(catDuplicada.status).toBe(409);

    const ejCatInexistente = await api('POST', '/ejercicios', trainer1Token, {
      nombre: 'Salto cajón',
      grupo_muscular: 'Categoría Inventada No Registrada',
    });
    expect(ejCatInexistente.status).toBe(422);

    const ejConNuevaCat = await api('POST', '/ejercicios', trainer1Token, {
      nombre: 'Salto al cajón',
      descripcion: 'Explosividad tren inferior',
      grupo_muscular: 'Pliometría',
    });
    expect(ejConNuevaCat.status).toBe(201);
    expect(ejConNuevaCat.data.grupo_muscular).toBe('Pliometría');

    // Soft delete de ejercicio y reactivación
    const delEj = await api('DELETE', `/ejercicios/${ejConNuevaCat.data.id}`, trainer1Token);
    expect(delEj.status).toBe(200);
    expect(delEj.data.activo).toBe(false);

    const listaSinEliminado = (await api('GET', '/ejercicios', trainer1Token)).data;
    expect(listaSinEliminado.some((e: any) => e.id === ejConNuevaCat.data.id)).toBe(false);

    const listaConEliminado = (await api('GET', '/ejercicios?incluir_inactivos=true', trainer1Token)).data;
    expect(listaConEliminado.some((e: any) => e.id === ejConNuevaCat.data.id)).toBe(true);

    const reactEj = await api('PATCH', `/ejercicios/${ejConNuevaCat.data.id}/reactivar`, trainer1Token);
    expect(reactEj.status).toBe(200);
    expect(reactEj.data.activo).toBe(true);

    // Soft delete de categoría: desaparece del desplegable y no permite crear ejercicios en ella hasta reactivar
    const delCat = await api('DELETE', `/ejercicios/categorias/${nuevaCat.data.id}`, trainer1Token);
    expect(delCat.status).toBe(200);
    expect(delCat.data.activo).toBe(false);

    const ejEnCatBorrada = await api('POST', '/ejercicios', trainer1Token, {
      nombre: 'Otro salto',
      grupo_muscular: 'Pliometría',
    });
    expect(ejEnCatBorrada.status).toBe(422);

    const reactCat = await api('PATCH', `/ejercicios/categorias/${nuevaCat.data.id}/reactivar`, trainer1Token);
    expect(reactCat.status).toBe(200);
    expect(reactCat.data.activo).toBe(true);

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
    const deportistas = (await api('GET', '/deportistas', trainer1Token)).data;
    const dep1 = deportistas.find((a: any) => a.email === 'deportista@gym.com');
    const dep2 = deportistas.find((a: any) => a.email === 'mateo@gym.com');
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

    // Desasociar adaptación (sale de las activas, queda en historial con ?incluir_inactivas=true) y volver a asociar
    const desasig = await api('PATCH', `/rutinas/adaptaciones/${adaptD2.data.id}/desasignar`, trainer1Token);
    expect(desasig.status).toBe(200);
    expect(desasig.data.activa).toBe(false);
    expect(desasig.data.fecha_desasignacion).toBeTruthy();

    const activasDep2 = (await api('GET', `/rutinas/deportista/${dep2.id}`, trainer1Token)).data;
    expect(activasDep2).toHaveLength(0);

    const historialAsigDep2 = (
      await api('GET', `/rutinas/deportista/${dep2.id}?incluir_inactivas=true`, trainer1Token)
    ).data;
    expect(historialAsigDep2).toHaveLength(1);
    expect(historialAsigDep2[0].activa).toBe(false);

    const reasig = await api('PATCH', `/rutinas/adaptaciones/${adaptD2.data.id}/reasignar`, trainer1Token);
    expect(reasig.status).toBe(200);
    expect(reasig.data.activa).toBe(true);

    // Regla: una sola rutina activa por persona — al asignar otra, la anterior pasa al historial
    const adaptD2Nueva = await api('POST', `/rutinas/${rutinaBase.id}/adaptar`, trainer1Token, {
      deportista_id: dep2.id,
      notas: 'Nueva fase',
    });
    expect(adaptD2Nueva.status).toBe(201);
    const activasTrasReemplazo = (await api('GET', `/rutinas/deportista/${dep2.id}`, trainer1Token)).data;
    expect(activasTrasReemplazo).toHaveLength(1);
    expect(activasTrasReemplazo[0].id).toBe(adaptD2Nueva.data.id);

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
          completado: true,
          molestias: 'Ninguna',
        },
        {
          ejercicio_id: ejs[1].id,
          series_realizadas: 4,
          repeticiones_realizadas: 8,
          carga_utilizada: 40,
          carga_objetivo_planificada: 45,
          unidad_carga: 'kg',
          completado: false,
          molestias: 'Falta de tiempo',
        },
      ],
    });
    expect(finalizada.status).toBe(201);
    expect(finalizada.data.estado).toBe('REALIZADO');
    expect(finalizada.data.completitud).toEqual({
      completados: 1,
      total: 2,
      porcentaje: 50,
    });

    const histDespues = (await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)).data;
    expect(histDespues).toHaveLength(1);
    expect(histDespues[0].completitud).toEqual({ completados: 1, total: 2, porcentaje: 50 });
    const regEj0 = histDespues[0].registros.find((r: any) => r.ejercicio_id === ejs[0].id);
    expect(regEj0.carga_utilizada).toBe(82.5);
    expect(regEj0.carga_objetivo_planificada).toBe(80);
    expect(regEj0.completado).toBe(true);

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
    const regTrasCambio = histTrasCambioRutina[0].registros.find((r: any) => r.ejercicio_id === ejs[0].id);
    expect(regTrasCambio.carga_utilizada).toBe(82.5);

    // R16: Desvincular deportista NO elimina su historial
    const desv = await api('PATCH', `/deportistas/${dep2.id}/desvincular`, trainer1Token);
    expect(desv.status).toBe(200);
    expect(desv.data.activo).toBe(false);

    const histTrasDesv = (
      await api('GET', `/entrenamientos/deportista/${dep2.id}/historial`, trainer1Token)
    ).data;
    expect(histTrasDesv).toHaveLength(1);

    // Soft delete y reactivación de rutina base (el historial previo permanece intacto - R13)
    const delRutina = await api('DELETE', `/rutinas/${rutinaBase.id}`, trainer1Token);
    expect(delRutina.status).toBe(200);
    expect(delRutina.data.activo).toBe(false);

    const rutinasActivas = (await api('GET', '/rutinas', trainer1Token)).data;
    expect(rutinasActivas.some((r: any) => r.id === rutinaBase.id)).toBe(false);

    const rutinasConInactivas = (await api('GET', '/rutinas?incluir_inactivas=true', trainer1Token)).data;
    expect(rutinasConInactivas.some((r: any) => r.id === rutinaBase.id)).toBe(true);

    const reactRutina = await api('PATCH', `/rutinas/${rutinaBase.id}/reactivar`, trainer1Token);
    expect(reactRutina.status).toBe(200);
    expect(reactRutina.data.activo).toBe(true);

    // Deportista 1 sigue viendo su propio historial (R3)
    const miHistD1 = await api('GET', `/entrenamientos/deportista/${dep1.id}/historial`, dep1Token);
    expect(miHistD1.status).toBe(200);
    expect(miHistD1.data.length).toBeGreaterThanOrEqual(2);
  });
});
