import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoEjerciciosModule } from '../../catalogo-ejercicios/infrastructure/catalogo-ejercicios.module';
import { GestionDeportistasModule } from '../../gestion-deportistas/infrastructure/gestion-deportistas.module';
import { RutinaService } from '../application/services/rutina.service';
import { RUTINA_REPOSITORY } from '../domain/rutina.domain';
import { RutinasController } from './controllers/rutinas.controller';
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
    RutinaService,
    {
      provide: RUTINA_REPOSITORY,
      useClass: RutinaTypeOrmRepository,
    },
  ],
  exports: [RUTINA_REPOSITORY, RutinaService],
})
export class PlanificacionRutinasModule {}
