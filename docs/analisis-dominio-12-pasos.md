# Análisis de Dominio (12 Pasos) — MVP Entrenamiento Físico

Siguiendo la metodología **Dominio → Requerimientos → Código**, se documentan los 12 pasos de análisis orientado a DDD a partir del Borrador del equipo.

---

## Paso 1 — Visión del dominio
Proporcionar a un **Personal Trainer** una plataforma digital para centralizar la gestión de sus **Deportistas**, diseñar **Rutinas** reutilizables y adaptables por persona, registrar sesiones de **Entrenamiento Realizado** (series, repeticiones, cargas y molestias) y permitir consultar **Historial** y **Evolución**.

**Fuera del alcance explícito:** gestión de cuotas o pagos, facturación, turnos o reservas, administración comercial de gimnasios, ventas de productos e integraciones con dispositivos deportivos.

## Paso 2 — Actores
| Actor | Rol | Qué necesita |
| :--- | :--- | :--- |
| **Personal Trainer** | Usuario de gestión | Gestionar sus deportistas, catálogo de ejercicios, diseñar/adaptar rutinas, iniciar y registrar sesiones, ver evolución y organizar su disponibilidad horaria. |
| **Deportista** | Usuario principal | Consultar su rutina asignada, su historial de entrenamientos, su evolución y los horarios de su entrenador. |
| **Admin** | Administrador | Supervisar usuarios y datos generales del sistema. |

## Paso 3 — Lenguaje Ubicuo
| Término | Definición | No confundir con |
| :--- | :--- | :--- |
| **Deportista** | Persona cuyo entrenamiento es administrado por un Entrenador Personal. | Entrenador Personal |
| **Entrenador Personal** | Profesional que planifica rutinas y registra entrenamientos. | Deportista |
| **Ejercicio** | Actividad física del catálogo reutilizable en distintas rutinas. | Entrenamiento |
| **Rutina** | Organización planificada de ejercicios (puede ser base reutilizable). | Sesión realizada |
| **Adaptación Individual** | Personalización de una rutina base para un deportista sin alterar la base ni a otros. | Rutina base |
| **Serie** | Conjunto de repeticiones de un ejercicio. | Repetición |
| **Repetición** | Ejecución individual de un movimiento. | Serie |
| **Carga** | Peso o resistencia planificada (`cargaObjetivo`) o utilizada (`cargaUtilizada`). | Cantidad de repeticiones |
| **Entrenamiento Realizado** | Sesión concreta en la que se ejecutan ejercicios (`EN_PROGRESO` → `REALIZADO`). | Rutina planificada |
| **Registro de Ejercicio** | Datos reales de ejecución de un ejercicio dentro de un entrenamiento. | Definición del ejercicio |
| **Historial** | Conjunto de entrenamientos guardados como `REALIZADO`. | Sesiones en progreso o rutinas |
| **Evolución** | Comparación del desempeño (carga y volumen) a lo largo del tiempo. | Entrenamiento actual |

## Paso 4 — Bounded Contexts
| Contexto | Tipo | Responsabilidad | Service del Front |
| :--- | :--- | :--- | :--- |
| **Planificación de Rutinas** | **Core** | Rutinas base, ejercicios planificados, reutilización y adaptaciones individuales. | `rutinaService.ts` |
| **Seguimiento del Entrenamiento** | **Core** | Inicio/cierre de sesiones, registros reales, molestias, historial y evolución. | `entrenamientoService.ts` |
| **Gestión de Alumnos** | Soporte | Registro, consulta, edición, desvinculación y reactivación de deportistas. | `alumnoService.ts` |
| **Catálogo de Ejercicios** | Soporte | Alta, consulta y modificación de ejercicios reutilizables. | `ejercicioService.ts` |
| **Gestión de Horarios** | Soporte | Organización y consulta de la disponibilidad horaria del entrenador (sin reservas). | `horarioService.ts` |
| **Acceso y Usuarios** | Soporte | Registro, login JWT y control de permisos por rol. | `usuarioService.ts` |

## Pasos 5 y 6 — Eventos de Dominio, Comandos y Políticas
| Comando | Actor | Tipo | Resultado (evento o lectura) | Política que dispara |
| :--- | :--- | :--- | :--- | :--- |
| Crear rutina base | Entrenador Personal | Comando | `RutinaBaseCreada` | Permitir reutilizarla para distintos deportistas |
| Adaptar y asignar rutina | Entrenador Personal | Comando | `AdaptacionIndividualRegistrada` / `RutinaAsignada` | Aislar cambios por deportista y habilitar consulta |
| Registrar comienzo del entrenamiento | Entrenador Personal | Comando | `EntrenamientoComenzado` (`EN_PROGRESO`) | Habilitar toma de datos sin aparecer aún en el historial (R14) |
| Finalizar / Registrar entrenamiento realizado | Entrenador Personal | Comando | `EntrenamientoRegistrado` (`REALIZADO`) | Incorporar la sesión al historial y evolución |
| Modificar registro de entrenamiento | Entrenador Personal | Comando | `RegistroEntrenamientoActualizado` | Recalcular consultas de evolución con datos actualizados |
| Consultar rutina / historial / evolución / horarios | Deportista o Entrenador autorizado | Consulta | Modelo de lectura | — |
| Comando con datos inválidos o sin permisos | Cualquier actor | Comando rechazado | `OperacionRechazada` (`422` / `403`) | Informar error legible sin persistir |

## Paso 7 — Agregados, Entidades y Value Objects
- **Agregado Raíz `Rutina`**: `id`, `nombre`, `descripcion`, `entrenadorId`, `esBase`, `ejercicios: EjercicioPlanificado[]`.
- **Entidad interna `EjercicioPlanificado`**: `ejercicioId`, `ejercicioNombre`, `series`, `repeticiones`, `cargaObjetivo`, `orden`.
- **Entidad `AdaptacionIndividual`**: `id`, `rutinaBaseId`, `rutinaNombre`, `deportistaId`, `entrenadorId`, `notas`, `ejercicios: EjercicioPlanificado[]`.
- **Agregado Raíz `EntrenamientoRealizado`**: `id`, `deportistaId`, `entrenadorId`, `rutinaId`, `rutinaNombre`, `fecha`, `estado` (`EN_PROGRESO` | `REALIZADO`), `observaciones`, `registros: RegistroEjercicio[]`.
- **Entidad interna `RegistroEjercicio`**: `ejercicioId`, `ejercicioNombre`, `seriesRealizadas`, `repeticionesRealizadas`, `cargaUtilizada`, `cargaObjetivoPlanificada`, `molestias`.
- **Value Objects inmutables**: `Carga` (valor >= 0, unidad `kg | lb | corporal`), `CantidadSeries` (entero > 0), `CantidadRepeticiones` (entero > 0), `FechaEntrenamiento`.
- **Entidades de soporte**: `Deportista`, `Ejercicio`, `HorarioTrabajo`, `Usuario`.

## Paso 8 — Invariantes y Reglas de Negocio (R1–R19)
Todas las reglas **R1 a R19** del Borrador están implementadas en el dominio/aplicación y cubiertas por tests automatizados (`backend/src/app.integration.spec.ts` y `*.domain.spec.ts`).

## Paso 9 — Casos de uso y consultas (CQS)
| Caso | Tipo | Contexto | Entrada | Salida | Reglas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CU1** Gestionar deportistas | Comando/Consulta | Gestión de Alumnos | nombre, email, objetivo | Deportista | R1, R2, R15, R16 |
| **CU2** Gestionar catálogo de ejercicios | Comando/Consulta | Catálogo | nombre, descripción, grupoMuscular | Ejercicio | R5, R15 |
| **CU3** Crear / editar rutina base | Comando | Planificación | nombre, descripción, ejercicios[] | Rutina | R4, R5, R6, R13, R17, R19 |
| **CU4** Adaptar / actualizar adaptación | Comando | Planificación | rutinaBaseId, deportistaId, ejercicios[], notas | AdaptacionIndividual | R2, R4, R8, R9, R10 |
| **CU5** Consultar rutinas asignadas | Consulta | Planificación | deportistaId | AdaptacionIndividual[] | R2, R3 |
| **CU6** Iniciar sesión (`EN_PROGRESO`) | Comando | Seguimiento | deportistaId, rutinaId?, observaciones? | EntrenamientoRealizado | R2, R11, R14, R18 |
| **CU7** Finalizar / registrar entrenamiento | Comando | Seguimiento | registros[], observaciones | EntrenamientoRealizado | R2, R6, R7, R11, R12, R14, R18 |
| **CU8** Modificar registro de entrenamiento | Comando | Seguimiento | entrenamientoId, registros[], observaciones | EntrenamientoRealizado | R2, R6, R12, R18 |
| **CU9** Consultar historial y evolución | Consulta | Seguimiento | deportistaId, ejercicioId? | Historial / Evolución | R2, R3, R13, R14, R16 |
| **CU10** Gestionar horarios | Comando/Consulta | Horarios | diaSemana, horaInicio, horaFin, notas | HorarioTrabajo | R15 |

## Paso 10 — Escenarios con datos reales
| # | Dado | Cuando | Entonces | Regla |
| :--- | :--- | :--- | :--- | :--- |
| **E1** | Trainer T1 tiene al deportista D2 y rutina base "Fuerza Full Body A" (Sentadilla 4x8 60kg) | T1 adapta la rutina para D2 con 80kg | D2 recibe 80kg; la rutina base conserva 60kg y D1 no se ve afectado | R8, R9, R10 |
| **E2** | Trainer T1 intenta crear rutina sin ejercicios, con series 0, carga -10 o ejercicio 9999 | Envía `POST /api/rutinas` | Error `422` y no se persiste nada | R4, R5, R6, R17 |
| **E3** | Trainer T1 inicia sesión de D2 (`EN_PROGRESO`) | Consulta historial antes y después de finalizar con 82.5kg | Antes de finalizar: historial vacío; al finalizar (`REALIZADO`): 1 sesión con carga real 82.5kg y objetivo 80kg | R7, R11, R12, R14 |
| **E4** | Trainer T2 intenta consultar historial de D1 (asociado a T1), o D1 consulta datos de D2 o intenta registrar sesión | Envía request autenticado | Error `403 Forbidden` | R2, R3, R15, R18 |
| **E5** | T1 renombra y cambia cargas de la rutina base | Consulta historial pasado de D2 | El historial conserva nombre original de la rutina y 82.5kg | R13 |
| **E6** | T1 desvincula a D2 | Consulta historial de D2 | `activo = false`, pero su historial permanece íntegro | R16 |
| **E7** | Request sin header `Authorization` | Cualquier endpoint de negocio | Error `401 Unauthorized` | R15 |

## Paso 11 — Contratos API
Convenciones: JSON en `snake_case`, header `Authorization: Bearer <token>`, fechas ISO 8601, errores `{ "error": "mensaje legible", "status_code": 4xx }`.

| Método y Ruta | Contexto | Salida OK | Errores |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/login` / `POST /api/auth/register` / `GET /api/auth/me` | Acceso | `200` / `201` | 401, 409, 422 |
| `GET /api/alumnos?incluir_inactivos=true` / `GET /api/alumnos/mi-perfil` / `GET /api/alumnos/:id` | Alumnos | `200` | 401, 403, 404 |
| `POST /api/alumnos` / `PUT /api/alumnos/:id` / `PATCH /api/alumnos/:id/desvincular` / `PATCH /api/alumnos/:id/reactivar` | Alumnos | `201` / `200` | 401, 403, 404, 409, 422 |
| `GET /api/ejercicios` / `GET /api/ejercicios/:id` / `POST /api/ejercicios` / `PUT /api/ejercicios/:id` | Catálogo | `200` / `201` | 401, 403, 404, 422 |
| `GET /api/rutinas` / `POST /api/rutinas` / `PUT /api/rutinas/:id` | Planificación | `200` / `201` | 401, 403, 404, 422 |
| `POST /api/rutinas/:id/adaptar` / `PUT /api/rutinas/adaptaciones/:adaptacionId` / `GET /api/rutinas/deportista/:deportistaId` | Planificación | `201` / `200` | 401, 403, 404, 422 |
| `POST /api/entrenamientos/iniciar` / `POST /api/entrenamientos/:id/finalizar` / `POST /api/entrenamientos` / `PUT /api/entrenamientos/:id` | Seguimiento | `201` / `200` | 401, 403, 404, 422 |
| `GET /api/entrenamientos/deportista/:id/en-progreso` / `historial` / `evolucion?ejercicio_id=` | Seguimiento | `200` | 401, 403, 404, 422 |
| `GET /api/horarios` / `POST /api/horarios` / `DELETE /api/horarios/:id` | Horarios | `200` / `201` | 401, 403, 404, 422 |

## Paso 12 — No funcionales y Decisiones Pendientes
- **Seguridad:** JWT Bearer obligatorio en todos los endpoints de negocio; `RolesGuard` + verificación de propiedad por entrenador/deportista.
- **Consistencia:** Invariantes encapsuladas en agregados y Value Objects; errores de validación normalizados en `422`.
- **Resiliencia Frontend:** Timeout HTTP de 8 segundos, manejo legible de backend caído con botón **Reintentar** y cierre de sesión ante `401`.

| Tema pendiente | Quién decide | Supuesto vigente en el MVP |
| :--- | :--- | :--- |
| Registro de molestias/dolores | Personal Trainer | Campo opcional `molestias` por ejercicio registrado y `observaciones` por sesión |
| Edición de sesiones pasadas | Negocio | Permitida al Trainer propietario para corregir errores de carga |
| Unidades de carga | Negocio | `kg`, `lb` y `corporal` (carga 0 permitida) |
| Deportista desvinculado | Negocio | No puede recibir nuevas rutinas ni sesiones, pero su historial sigue accesible (R16) y puede reactivarse |
