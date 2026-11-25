import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoEjerciciosModule } from '../../catalogo-ejercicios/infrastructure/catalogo-ejercicios.module';
import { GestionAlumnosModule } from '../../gestion-alumnos/infrastructure/gestion-alumnos.module';
import { PlanificacionRutinasModule } from '../../planificacion-rutinas/infrastructure/planificacion-rutinas.module';
import { EntrenamientoService } from '../application/services/entrenamiento.service';
import { ENTRENAMIENTO_REPOSITORY } from '../domain/entrenamiento.domain';
import { EntrenamientosController } from './controllers/entrenamientos.controller';
import {
  EntrenamientoOrmEntity,
  RegistroEjercicioOrmEntity,
} from './persistence/entrenamiento.orm-entity';
import { EntrenamientoTypeOrmRepository } from './persistence/entrenamiento.typeorm-repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([EntrenamientoOrmEntity, RegistroEjercicioOrmEntity]),
    GestionAlumnosModule,
    CatalogoEjerciciosModule,
    PlanificacionRutinasModule,
  ],
  controllers: [EntrenamientosController],
  providers: [
    EntrenamientoService,
    {
      provide: ENTRENAMIENTO_REPOSITORY,
      useClass: EntrenamientoTypeOrmRepository,
    },
  ],
  exports: [ENTRENAMIENTO_REPOSITORY, EntrenamientoService],
})
export class SeguimientoEntrenamientoModule {}
