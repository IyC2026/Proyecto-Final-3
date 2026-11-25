# Tasks — Implementación MVP Entrenamiento Físico

- [x] **1. Análisis de dominio (12 pasos), ADRs, Steering de Lenguaje Ubicuo y Specs EARS**
- [x] **2. Backend — Núcleo compartido (`shared/`)**: Excepciones puras de dominio, `DomainExceptionFilter` + `ValidationPipe (422)`, Value Objects (`Carga`, `CantidadSeries`, `CantidadRepeticiones`, `FechaEntrenamiento`), guards JWT y Roles.
- [x] **3. Backend — Contextos de Soporte**: `acceso-usuarios`, `gestion-alumnos` (alta, edición, desvinculación/reactivación R1/R2/R16), `catalogo-ejercicios` (alta, consulta, edición), `gestion-horarios` (validación 24h).
- [x] **4. Backend — Contextos Core**: `planificacion-rutinas` (`Rutina`, `EjercicioPlanificado`, `AdaptacionIndividual` con orden único R19 y edición aislada R8/R10) y `seguimiento-entrenamiento` (`EntrenamientoRealizado` con ciclo `EN_PROGRESO` → `REALIZADO` R14, `cargaObjetivoPlanificada` vs `cargaUtilizada` R7, molestias, historial y evolución).
- [x] **5. Backend — Seed de datos iniciales (incluyendo horarios), Tests unitarios de dominio y Tests E2E HTTP cubriendo R1–R19**.
- [x] **6. Frontend — Cliente HTTP único (timeout 8s + reintento), 6 Services separados por Bounded Context (sin `any`) y UI modular (SOLID) para Personal Trainer y Deportista con gráfico de evolución y sesión en vivo**.
