import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoEjerciciosModule } from '../../catalogo-ejercicios/infrastructure/catalogo-ejercicios.module';
import { GestionDeportistasModule } from '../../gestion-deportistas/infrastructure/gestion-deportistas.module';
import { PlanificacionRutinasModule } from '../../planificacion-rutinas/infrastructure/planificacion-rutinas.module';
import { RegistrosEjercicioFactory } from '../application/factories/registros-ejercicio.factory';
import { EntrenamientoQueryService } from '../application/queries/entrenamiento-query.service';
import { ActualizarEntrenamientoUseCase } from '../application/use-cases/actualizar-entrenamiento.use-case';
import { FinalizarEntrenamientoUseCase } from '../application/use-cases/finalizar-entrenamiento.use-case';
import { IniciarEntrenamientoUseCase } from '../application/use-cases/iniciar-entrenamiento.use-case';
import { RegistrarEntrenamientoUseCase } from '../application/use-cases/registrar-entrenamiento.use-case';
import { ENTRENAMIENTO_REPOSITORY } from '../domain/entrenamiento.domain';
import { EntrenamientosController } from './controllers/entrenamientos.controller';
import {
  EntrenamientoOrmEntity,
  RegistroEjercicioOrmEntity,
} from './persistence/entrenamiento.orm-entity';
import { EntrenamientoTypeOrmRepository } from './persistence/entrenamiento.typeorm-repository';
import { DeportistaEntrenamientoValidator } from './validators/deportista-entrenamiento.validator';
import { RegistroEjercicioValidator } from './validators/registro-ejercicio.validator';

@Module({
  imports: [
    TypeOrmModule.forFeature([EntrenamientoOrmEntity, RegistroEjercicioOrmEntity]),
    GestionDeportistasModule,
    CatalogoEjerciciosModule,
    PlanificacionRutinasModule,
  ],
  controllers: [EntrenamientosController],
  providers: [
    EntrenamientoQueryService,
    RegistrosEjercicioFactory,
    DeportistaEntrenamientoValidator,
    RegistroEjercicioValidator,
    IniciarEntrenamientoUseCase,
    FinalizarEntrenamientoUseCase,
    RegistrarEntrenamientoUseCase,
    ActualizarEntrenamientoUseCase,
    {
      provide: ENTRENAMIENTO_REPOSITORY,
      useClass: EntrenamientoTypeOrmRepository,
    },
  ],
  exports: [ENTRENAMIENTO_REPOSITORY],
})
export class SeguimientoEntrenamientoModule {}
