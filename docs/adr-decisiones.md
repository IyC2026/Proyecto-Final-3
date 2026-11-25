# Architecture Decision Records (ADR)

Registro y justificación de las decisiones de ingeniería tomadas en el MVP de Entrenamiento Físico, aplicando las lecciones aprendidas de Proyecto 1 y los criterios de Ingeniería y Calidad de Software.

---

## ADR-001: Separación estricta entre Entidades de Dominio y Entidades ORM
- **Contexto:** En proyectos NestJS convencionales (como Proyecto 1), las clases de `domain/entities/` llevan decoradores de TypeORM (`@Entity`, `@Column`, `@ManyToOne`) y Swagger (`@ApiProperty`), acoplando el negocio a la base de datos y generando modelos anémicos.
- **Decisión:** Las entidades, agregados y Value Objects en `domain/` son clases TypeScript puras sin dependencias de TypeORM, Express ni Swagger. La persistencia reside exclusivamente en `infrastructure/persistence/` con entidades ORM (`*.orm-entity.ts`) y conversión explícita `toDomain()` / `fromDomain()`.
- **Alternativas consideradas:** Usar entidades TypeORM directamente en el dominio (descartada por acoplamiento y dificultad para testear invariantes de forma aislada).
- **Consecuencias:** Permite probar todas las invariantes (R1–R19) con tests unitarios rápidos sin levantar base de datos, a cambio de una capa de mapeo pequeña y clara.

## ADR-002: Excepciones de Dominio desacopladas de HTTP + Código 422 uniforme
- **Contexto:** Lanzar `BadRequestException` desde Value Objects o entidades acopla el dominio al transporte HTTP y genera inconsistencia entre `400` y `422`.
- **Decisión:** El dominio lanza excepciones semánticas (`BusinessRuleViolationException`, `EntityNotFoundDomainException`, `ForbiddenDomainException`, `ConflictDomainException`). Un único filtro global (`DomainExceptionFilter`) las traduce a `422`, `404`, `403` y `409` con cuerpo `{ "error": "...", "status_code": 4xx }`, y `ValidationPipe` usa `errorHttpStatusCode: 422`.
- **Consecuencias:** Contrato API consistente y dominio 100% agnóstico del protocolo.

## ADR-003: Aislamiento de Adaptaciones e Inmutabilidad Histórica (R7, R8, R10, R13)
- **Contexto:** Editar una rutina base o una adaptación no puede afectar a otros deportistas ni alterar entrenamientos ya ejecutados en el pasado.
- **Decisión:**
  1. `AdaptacionIndividual` guarda su propia lista independiente de `EjercicioPlanificado` referenciando `rutinaBaseId` y `deportistaId`.
  2. `EntrenamientoRealizado` y `RegistroEjercicio` guardan los valores efectivamente realizados (`cargaUtilizada`, `seriesRealizadas`, `repeticionesRealizadas`) junto con el snapshot informativo de `rutinaNombre`, `ejercicioNombre` y `cargaObjetivoPlanificada`.
- **Consecuencias:** Cumplimiento garantizado de R7, R8, R10 y R13 sin lógica frágil de versionado de tablas.

## ADR-004: Ciclo de vida `EN_PROGRESO` → `REALIZADO` para cumplir R14
- **Contexto:** El modelo de dominio distingue *Registrar comienzo del entrenamiento* de *Registrar entrenamiento realizado*, y R14 exige que el historial excluya sesiones no guardadas como realizadas.
- **Decisión:** `EntrenamientoRealizado` modela explícitamente `estado: 'EN_PROGRESO' | 'REALIZADO'`. Los métodos `iniciar()` y `finalizar()` gobiernan la transición, y las consultas de historial y evolución filtran estrictamente por `estado = 'REALIZADO'`.
- **Consecuencias:** El entrenador puede abrir la sesión del día en vivo y cerrarla al terminar sin contaminar estadísticas ni historial con sesiones incompletas.

## ADR-005: Monolito Modular + SQLite por defecto (KISS)
- **Contexto:** Dividir un MVP académico en microservicios añadiría complejidad operativa innecesaria (violando KISS).
- **Decisión:** Monolito modular en NestJS dividido en los 6 Bounded Contexts con inversión de dependencias mediante puertos (`Symbol` + interfaces). SQLite es la base por defecto para ejecución inmediata sin infraestructura previa, con soporte MySQL vía `DB_TYPE=mysql` y `docker-compose.yml`.
- **Consecuencias:** Arranque en segundos y tests de integración E2E contra SQLite `:memory:`, manteniendo fronteras listas para escalar.

## ADR-006: Frontend desacoplado por Bounded Context y componentes con Responsabilidad Única (SOLID)
- **Contexto:** Concentrar llamadas HTTP o toda la UI en un único archivo viola Single Responsibility y dificulta el mantenimiento.
- **Decisión:** Un único `httpClient.ts` (URL base `VITE_API_URL`, token Bearer, timeout 8s y manejo de errores), 6 services independientes (`usuarioService.ts`, `alumnoService.ts`, `ejercicioService.ts`, `rutinaService.ts`, `entrenamientoService.ts`, `horarioService.ts`) traduciendo `snake_case` ↔ `camelCase`, y componentes separados por rol y pestaña.
- **Consecuencias:** Cambiar un contrato de un contexto impacta un solo archivo de servicio; los componentes no conocen URLs, headers ni el formato `snake_case` del backend.
