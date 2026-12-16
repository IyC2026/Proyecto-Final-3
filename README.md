# Proyecto Final — MVP de Entrenamiento Físico y Seguimiento

Sistema web para la gestión y el seguimiento del entrenamiento físico para un **Entrenador Personal**, sus **Deportistas** y un rol **Administrador**, construido aplicando **Domain-Driven Design (DDD)**, **CQS** y **SOLID**.

---

## Estructura del proyecto

```text
Proyecto-Final-3/
├── backend/                         # API REST NestJS + DDD puro + TypeORM (SQLite/MySQL)
│   └── src/
│       ├── contexts/                # 6 Bounded Contexts (domain / application / infrastructure)
│       │   ├── acceso-usuarios/
│       │   ├── gestion-deportistas/
│       │   ├── catalogo-ejercicios/
│       │   ├── planificacion-rutinas/
│       │   ├── seguimiento-entrenamiento/
│       │   └── gestion-horarios/
│       ├── shared/                  # Value Objects, Guards JWT/Roles y Exception Filter
│       └── seed/                    # Datos iniciales de demostración
└── frontend/                        # SPA React + Vite + TypeScript (6 services por contexto)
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

### 2. Tests (Unitarios + Integración E2E)
```bash
cd backend
npm test
```
Ejecuta **27 suites (80 tests)** que verifican Value Objects, Agregados, Casos de Uso, Validadores y el cumplimiento end-to-end de las reglas de negocio (**R1–R22**) contra SQLite en memoria (`npm run test:cov` para reporte de cobertura).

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
