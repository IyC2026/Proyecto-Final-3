import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoEjerciciosModule } from '../../catalogo-ejercicios/infrastructure/catalogo-ejercicios.module';
import { GestionDeportistasModule } from '../../gestion-deportistas/infrastructure/gestion-deportistas.module';
import { EjerciciosPlanificadosFactory } from '../application/factories/ejercicios-planificados.factory';
import { RutinaQueryService } from '../application/queries/rutina-query.service';
import { ActualizarAdaptacionUseCase } from '../application/use-cases/actualizar-adaptacion.use-case';
import { ActualizarRutinaUseCase } from '../application/use-cases/actualizar-rutina.use-case';
import { AdaptarRutinaUseCase } from '../application/use-cases/adaptar-rutina.use-case';
import { CrearRutinaUseCase } from '../application/use-cases/crear-rutina.use-case';
import { DesasignarAdaptacionUseCase } from '../application/use-cases/desasignar-adaptacion.use-case';
import { EliminarRutinaUseCase } from '../application/use-cases/eliminar-rutina.use-case';
import { ReactivarRutinaUseCase } from '../application/use-cases/reactivar-rutina.use-case';
import { ReasignarAdaptacionUseCase } from '../application/use-cases/reasignar-adaptacion.use-case';
import { RUTINA_REPOSITORY } from '../domain/rutina.domain';
import { RutinasController } from './controllers/rutinas.controller';
import { EjercicioPlanificadoValidator } from './validators/ejercicio-planificado.validator';
import {
  AdaptacionOrmEntity,
  EjercicioPlanificadoOrmEntity,
  RutinaOrmEntity,
} from './persistence/rutina.orm-entity';
import { RutinaTypeOrmRepository } from './persistence/rutina.typeorm-repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RutinaOrmEntity,
      EjercicioPlanificadoOrmEntity,
      AdaptacionOrmEntity,
    ]),
    CatalogoEjerciciosModule,
    GestionDeportistasModule,
  ],
  controllers: [RutinasController],
  providers: [
    RutinaQueryService,
    EjerciciosPlanificadosFactory,
    EjercicioPlanificadoValidator,
    CrearRutinaUseCase,
    ActualizarRutinaUseCase,
    EliminarRutinaUseCase,
    ReactivarRutinaUseCase,
    AdaptarRutinaUseCase,
    ActualizarAdaptacionUseCase,
    DesasignarAdaptacionUseCase,
    ReasignarAdaptacionUseCase,
    {
      provide: RUTINA_REPOSITORY,
      useClass: RutinaTypeOrmRepository,
    },
  ],
  exports: [RUTINA_REPOSITORY],
})
export class PlanificacionRutinasModule {}
