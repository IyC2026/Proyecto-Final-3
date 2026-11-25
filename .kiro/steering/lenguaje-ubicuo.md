# Steering — Lenguaje Ubicuo del Dominio

Usar siempre estos términos exactos en código, endpoints, pantallas, documentación y tests:

- **Deportista** (no "Cliente" ni "Socio"): persona que entrena bajo supervisión de un Entrenador Personal.
- **Entrenador Personal** / `PERSONAL_TRAINER` (no "Profesor" en modelos técnicos): responsable de gestionar deportistas, planificar rutinas y registrar sesiones.
- **Ejercicio**: actividad del catálogo reutilizable en múltiples rutinas.
- **Rutina**: conjunto planificado de `EjercicioPlanificado` (puede ser `esBase = true`).
- **Adaptación Individual** (`AdaptacionIndividual`): copia personalizada de una rutina base para un deportista puntual sin modificar la rutina base ni a otros deportistas.
- **Carga**: Value Object inmutable con `valor` (>= 0) y `unidad` (`kg` | `lb` | `corporal`). Distinguir siempre `cargaObjetivo` (planificada) de `cargaUtilizada` (real).
- **Entrenamiento Realizado** (`EntrenamientoRealizado`): sesión concreta con ciclo `EN_PROGRESO` → `REALIZADO`.
- **Registro de Ejercicio** (`RegistroEjercicio`): resultado real de un ejercicio en una sesión (series realizadas, repeticiones realizadas, carga utilizada y molestias).
- **Historial**: lista de `EntrenamientoRealizado` en estado `REALIZADO`.
- **Evolución**: serie temporal de carga máxima y volumen total calculada desde el Historial.
