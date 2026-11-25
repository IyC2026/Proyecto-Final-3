# Proyecto Final — MVP de Entrenamiento Físico y Seguimiento

Sistema web para la gestión y el seguimiento del entrenamiento físico por parte de un **Personal Trainer** y sus **Deportistas**, construido aplicando **Domain-Driven Design (DDD)**, **SOLID**, **KISS** y **Spec-Driven Development (EARS)**.

---

## Estructura del proyecto

```text
ProyectoFinal/
├── .kiro/
│   ├── specs/entrenamiento/         # Spec-Driven Development (EARS)
│   │   ├── requirements.md          # Historias de usuario, criterios EARS y trazabilidad R1–R19
│   │   ├── design.md                # Arquitectura DDD, capas, módulos y flujo de datos
│   │   └── tasks.md                 # Tareas de implementación completadas
│   └── steering/
│       └── lenguaje-ubicuo.md       # Glosario del Lenguaje Ubicuo del proyecto
├── docs/                            # Artefactos de Ingeniería de Software
│   ├── analisis-dominio-12-pasos.md # Análisis completo (Pasos 1 a 12, CQS, escenarios, API)
│   └── adr-decisiones.md            # Architecture Decision Records (justificación técnica)
├── backend/                         # API REST NestJS + DDD puro + TypeORM (SQLite/MySQL)
└── frontend/                        # SPA React + Vite + TypeScript (Services por Bounded Context)
```

---

## Arranque rápido

### 1. Backend
```bash
cd backend
npm install
npm run start:dev
```
- API disponible en `http://localhost:3000/api`
- Swagger UI en `http://localhost:3000/api/docs`
- Base de datos por defecto: **SQLite** (`data/entrenamiento.sqlite`), se crea y se siembra automáticamente en el primer arranque.
- Opcional MySQL: levantar `docker-compose up -d` y configurar `DB_TYPE=mysql` en `.env`.

### 2. Tests (Unitarios de Dominio + Integración E2E)
```bash
cd backend
npm test
```
Ejecuta 5 suites (16 tests) que verifican Value Objects, Agregados, Entidades de soporte y el cumplimiento end-to-end de las reglas **R1–R19** contra SQLite en memoria.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
- Aplicación disponible en `http://localhost:5173`
- Credenciales de prueba (seed automático):
  - **Personal Trainer:** `trainer@gym.com` / `123456`
  - **Deportista:** `deportista@gym.com` / `123456`
  - **Admin:** `admin@gym.com` / `123456`
