import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EjercicioService } from '../application/services/ejercicio.service';
import {
  CATEGORIA_EJERCICIO_REPOSITORY,
  EJERCICIO_REPOSITORY,
} from '../domain/ejercicio.domain';
import { EjerciciosController } from './controllers/ejercicios.controller';
import {
  CategoriaEjercicioOrmEntity,
  EjercicioOrmEntity,
} from './persistence/ejercicio.orm-entity';
import {
  CategoriaEjercicioTypeOrmRepository,
  EjercicioTypeOrmRepository,
} from './persistence/ejercicio.typeorm-repository';

@Module({
  imports: [TypeOrmModule.forFeature([EjercicioOrmEntity, CategoriaEjercicioOrmEntity])],
  controllers: [EjerciciosController],
  providers: [
    EjercicioService,
    {
      provide: EJERCICIO_REPOSITORY,
      useClass: EjercicioTypeOrmRepository,
    },
    {
      provide: CATEGORIA_EJERCICIO_REPOSITORY,
      useClass: CategoriaEjercicioTypeOrmRepository,
    },
  ],
  exports: [EJERCICIO_REPOSITORY, CATEGORIA_EJERCICIO_REPOSITORY, EjercicioService],
})
export class CatalogoEjerciciosModule {}
