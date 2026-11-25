import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EjercicioService } from '../application/services/ejercicio.service';
import { EJERCICIO_REPOSITORY } from '../domain/ejercicio.domain';
import { EjerciciosController } from './controllers/ejercicios.controller';
import { EjercicioOrmEntity } from './persistence/ejercicio.orm-entity';
import { EjercicioTypeOrmRepository } from './persistence/ejercicio.typeorm-repository';

@Module({
  imports: [TypeOrmModule.forFeature([EjercicioOrmEntity])],
  controllers: [EjerciciosController],
  providers: [
    EjercicioService,
    {
      provide: EJERCICIO_REPOSITORY,
      useClass: EjercicioTypeOrmRepository,
    },
  ],
  exports: [EJERCICIO_REPOSITORY, EjercicioService],
})
export class CatalogoEjerciciosModule {}
