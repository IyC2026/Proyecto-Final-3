# Design Document — MVP Entrenamiento Físico

## Arquitectura General
Monolito modular en **NestJS + TypeScript** organizado en los 6 Bounded Contexts identificados en el análisis de dominio:
- **Core:** `planificacion-rutinas`, `seguimiento-entrenamiento`
- **Soporte:** `acceso-usuarios`, `gestion-alumnos`, `catalogo-ejercicios`, `gestion-horarios`

## Estructura interna de cada Bounded Context (DDD + Hexagonal)
```text
src/contexts/<bounded-context>/
├── domain/
│   ├── *.domain.ts           # Agregados raíz, entidades puras (con comportamiento e invariantes) y puertos (interfaces)
│   └── *.domain.spec.ts      # Tests unitarios puros sin BD ni NestJS
├── application/
│   ├── dto/                  # DTOs de entrada (snake_case) con class-validator
│   └── services/             # Casos de uso (CQS), validación de permisos y serialización snake_case
└── infrastructure/
    ├── controllers/          # Adaptadores REST (NestJS + Swagger + @Roles)
    ├── persistence/          # Entidades ORM TypeORM (*.orm-entity.ts) y Repositorios concretos
    └── *.module.ts           # Cableado de inyección de dependencias (ports → adapters)
```

## Núcleo Compartido (`src/shared/`)
- `domain/exceptions/domain.exception.ts`: `DomainException`, `BusinessRuleViolationException`, `EntityNotFoundDomainException`, `ForbiddenDomainException`, `ConflictDomainException`.
- `domain/value-objects/`: `Carga`, `CantidadSeries`, `CantidadRepeticiones`, `FechaEntrenamiento`.
- `infrastructure/auth/`: `JwtAuthGuard`, `RolesGuard`, `@Roles()`, `@Public()`, `@CurrentUser()`.
- `infrastructure/filters/domain-exception.filter.ts`: traducción uniforme de excepciones a `{ error, status_code }`.

## Flujo de datos
`Controller (HTTP)` → `ValidationPipe (422)` → `JwtAuthGuard / RolesGuard` → `Application Service (CQS)` → `Domain Aggregate / Value Objects (Invariantes)` → `Port (Interface)` → `TypeORM Repository Adapter` → `ORM Entity Mapper` → `SQLite / MySQL`.

## Arquitectura Frontend (`frontend/src/`)
- `api/httpClient.ts`: único cliente HTTP (`VITE_API_URL`, token Bearer, timeout 8s, `ApiError`).
- `services/`: un archivo por Bounded Context (`usuarioService.ts`, `alumnoService.ts`, `ejercicioService.ts`, `rutinaService.ts`, `entrenamientoService.ts`, `horarioService.ts`) encargado de mapear `snake_case` ↔ `camelCase`.
- `components/`: `LoginView`, `AthleteDashboard`, `TrainerDashboard`, `EvolutionPanel` y subcomponentes de pestaña (`AlumnosTab`, `EjerciciosTab`, `RutinasTab`, `SesionTab`, `SeguimientoTab`, `HorariosTab`).
