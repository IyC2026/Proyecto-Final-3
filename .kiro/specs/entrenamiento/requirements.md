# Requirements Document — MVP Entrenamiento Físico

## Introduction
Plataforma digital para que un Personal Trainer organice a sus deportistas, planifique rutinas reutilizables y adaptables, inicie y registre sesiones de entrenamiento realizadas y permita consultar historial y evolución. El frontend consume el backend mediante services separados por Bounded Context sobre un único cliente HTTP.

## Glossary
- **Deportista**: persona cuyo entrenamiento es administrado por un Entrenador Personal.
- **Entrenador Personal**: profesional que gestiona deportistas, diseña rutinas y registra sesiones.
- **Ejercicio**: actividad física del catálogo reutilizable en distintas rutinas.
- **Rutina**: organización planificada de ejercicios (puede ser base reutilizable).
- **Adaptación Individual**: personalización de una rutina base para un deportista sin alterar la base ni otras adaptaciones.
- **Serie / Repetición / Carga**: parámetros planificados (`cargaObjetivo`) o realizados (`cargaUtilizada`).
- **Entrenamiento Realizado**: sesión concreta (`EN_PROGRESO` → `REALIZADO`) con los ejercicios efectivamente ejecutados.
- **Historial / Evolución**: consultas construidas exclusivamente a partir de entrenamientos `REALIZADO`.

## Requirements

### Requirement 1: Acceso, roles y propiedad de datos (R1, R2, R3, R15)
**User Story:** Como usuario del sistema, quiero autenticarme con mi rol para acceder únicamente a los datos que me corresponden.

#### Acceptance Criteria
1. THE SYSTEM SHALL exigir el header `Authorization: Bearer <token>` en todos los endpoints de negocio.
2. IF un request no incluye un token válido THEN THE SYSTEM SHALL responder con código `401`.
3. THE SYSTEM SHALL asociar cada Deportista a exactamente un Entrenador Personal responsable (`R1`).
4. IF un Entrenador Personal intenta consultar o modificar datos de un Deportista no asociado a él THEN THE SYSTEM SHALL rechazar la operación con código `403` (`R2`, `R15`).
5. IF un Deportista intenta consultar rutinas, historial o evolución de otro Deportista THEN THE SYSTEM SHALL rechazar la operación con código `403` (`R3`).

### Requirement 2: Gestión de Deportistas y Desvinculación (R1, R2, R16)
**User Story:** Como Entrenador Personal, quiero registrar, editar y desvincular deportistas sin perder su historial.

#### Acceptance Criteria
1. WHEN el Entrenador registra un Deportista THEN THE SYSTEM SHALL validarlo y asociarlo automáticamente al Entrenador autenticado (`R1`).
2. IF el email ya pertenece a un Deportista existente o a un usuario con otro rol THEN THE SYSTEM SHALL rechazar el alta con código `409`.
3. WHEN el Entrenador desvincula un Deportista THEN THE SYSTEM SHALL marcarlo como inactivo sin eliminar su historial de entrenamientos (`R16`).

### Requirement 3: Catálogo de Ejercicios (R5)
**User Story:** Como Entrenador Personal, quiero crear, consultar y modificar ejercicios para reutilizarlos en distintas rutinas.

#### Acceptance Criteria
1. WHEN el Entrenador crea o modifica un Ejercicio con nombre y grupo muscular válidos THEN THE SYSTEM SHALL guardarlo en el catálogo.
2. IF el nombre o grupo muscular está vacío THEN THE SYSTEM SHALL rechazar la operación con código `422`.

### Requirement 4: Planificación y Adaptación de Rutinas (R4, R5, R6, R8, R9, R10, R17, R19)
**User Story:** Como Entrenador Personal, quiero crear rutinas base y adaptarlas individualmente para cada deportista sin alterar la rutina original.

#### Acceptance Criteria
1. IF una Rutina no tiene nombre o no contiene al menos un ejercicio THEN THE SYSTEM SHALL rechazar su creación o actualización con código `422` (`R4`).
2. THE SYSTEM SHALL validar que cada ejercicio planificado refiera a un Ejercicio existente del catálogo (`R5`) y posea un orden entero positivo único dentro de la rutina (`R19`).
3. IF la cantidad de series o repeticiones es menor o igual a `0` o no es entera THEN THE SYSTEM SHALL rechazar la operación con código `422` (`R6`).
4. IF la carga objetivo es negativa THEN THE SYSTEM SHALL rechazar la operación con código `422` (`R17`).
5. WHEN el Entrenador adapta una Rutina Base o modifica una Adaptación Individual THEN THE SYSTEM SHALL conservar intactas la Rutina Base y las adaptaciones de otros deportistas (`R8`, `R9`, `R10`).

### Requirement 5: Seguimiento, Sesiones Realizadas, Historial y Evolución (R7, R11, R12, R13, R14, R18)
**User Story:** Como Entrenador Personal, quiero iniciar, registrar y corregir sesiones de entrenamiento con cargas y repeticiones reales para construir historial y evolución confiables.

#### Acceptance Criteria
1. IF un usuario sin rol de Entrenador Personal autorizado intenta iniciar, registrar o editar una sesión THEN THE SYSTEM SHALL rechazar la operación con código `403` (`R18`).
2. IF un entrenamiento no está asociado a un Deportista existente o no tiene fecha válida THEN THE SYSTEM SHALL rechazarlo con código `422` (`R11`).
3. WHEN el Entrenador inicia una sesión (`EN_PROGRESO`) THEN THE SYSTEM SHALL excluirla del historial y la evolución hasta que se finalice como `REALIZADO` con al menos un registro válido (`R12`, `R14`).
4. THE SYSTEM SHALL registrar la carga utilizada por separado de la carga objetivo planificada (`R7`) y permitir registrar molestias reportadas.
5. WHEN se modifica una Rutina posteriormente THEN THE SYSTEM SHALL mantener inalterados los registros de entrenamientos realizados anteriormente (`R13`).

### Requirement 6: Organización de Horarios del Entrenador
**User Story:** Como Entrenador Personal, quiero registrar y consultar mi disponibilidad horaria sin un sistema de reservas.

#### Acceptance Criteria
1. WHEN el Entrenador registra un bloque horario con formato `HH:MM` válido y hora de fin posterior a hora de inicio THEN THE SYSTEM SHALL almacenarlo.
2. IF el formato de hora es inválido o la hora de fin es menor o igual a la de inicio THEN THE SYSTEM SHALL rechazar el registro con código `422`.

### Requirement 7: Organización Frontend y Resiliencia (Requerimientos de Arquitectura)
**User Story:** Como desarrollador y usuario, quiero que el acceso al backend esté separado por Bounded Context y muestre mensajes claros si el servidor no responde.

#### Acceptance Criteria
1. THE SYSTEM SHALL concentrar la URL base (`VITE_API_URL`), el token Bearer, el timeout de 8 segundos y el manejo de errores en un único cliente HTTP.
2. THE SYSTEM SHALL proveer un archivo de servicio por Bounded Context (`usuarioService`, `alumnoService`, `ejercicioService`, `rutinaService`, `entrenamientoService`, `horarioService`) traduciendo `snake_case` ↔ `camelCase`.
3. IF el servidor no responde o supera el timeout de 8 segundos THEN THE SYSTEM SHALL mostrar un mensaje legible junto con la opción de **Reintentar**.

## Trazabilidad (Análisis → Requerimiento → Tests)
| Requirement | Contexto / CU | Reglas cubiertas | Tests que lo verifican |
| :--- | :--- | :--- | :--- |
| Req 1 | Acceso y Alumnos | R1, R2, R3, R15 | `app.integration.spec.ts` |
| Req 2 | Gestión de Alumnos (CU1) | R1, R2, R16 | `deportista-y-soporte.domain.spec.ts`, `app.integration.spec.ts` |
| Req 3 | Catálogo (CU2) | R5 | `deportista-y-soporte.domain.spec.ts`, `app.integration.spec.ts` |
| Req 4 | Planificación (CU3–CU5) | R4, R5, R6, R8–R10, R17, R19 | `value-objects.spec.ts`, `rutina.domain.spec.ts`, `app.integration.spec.ts` |
| Req 5 | Seguimiento (CU6–CU9) | R6, R7, R11–R14, R18 | `entrenamiento.domain.spec.ts`, `app.integration.spec.ts` |
| Req 6 | Horarios (CU10) | R15 | `deportista-y-soporte.domain.spec.ts` |
| Req 7 | Frontend SPA | Restricción de arquitectura | `tsc && vite build` |
