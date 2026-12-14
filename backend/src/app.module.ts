import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { AccesoUsuariosModule } from './contexts/acceso-usuarios/infrastructure/acceso-usuarios.module';
import { CatalogoEjerciciosModule } from './contexts/catalogo-ejercicios/infrastructure/catalogo-ejercicios.module';
import { GestionDeportistasModule } from './contexts/gestion-deportistas/infrastructure/gestion-deportistas.module';
import { GestionHorariosModule } from './contexts/gestion-horarios/infrastructure/gestion-horarios.module';
import { PlanificacionRutinasModule } from './contexts/planificacion-rutinas/infrastructure/planificacion-rutinas.module';
import { SeguimientoEntrenamientoModule } from './contexts/seguimiento-entrenamiento/infrastructure/seguimiento-entrenamiento.module';
import { SeedService } from './seed/seed.service';
import { JwtAuthGuard } from './shared/infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from './shared/infrastructure/auth/roles.guard';

export function buildDatabaseConfig() {
  const dbType = process.env.DB_TYPE || 'sqlite';
  if (dbType === 'mysql') {
    return {
      type: 'mysql' as const,
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || 'rootpassword',
      database: process.env.DB_DATABASE || 'entrenamiento_mvp',
      autoLoadEntities: true,
      synchronize: true,
      extra: {
        allowPublicKeyRetrieval: true,
      },
    };
  }

  const sqlitePath = process.env.DB_SQLITE_PATH || 'data/entrenamiento.sqlite';
  if (sqlitePath !== ':memory:') {
    const dir = path.dirname(sqlitePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  return {
    type: 'sqlite' as const,
    database: sqlitePath,
    autoLoadEntities: true,
    synchronize: true,
  };
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'entrenamiento-mvp-secret-2026',
      signOptions: { expiresIn: '12h' },
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => buildDatabaseConfig(),
    }),
    AccesoUsuariosModule,
    GestionDeportistasModule,
    CatalogoEjerciciosModule,
    PlanificacionRutinasModule,
    SeguimientoEntrenamientoModule,
    GestionHorariosModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    SeedService,
  ],
})
export class AppModule {}
