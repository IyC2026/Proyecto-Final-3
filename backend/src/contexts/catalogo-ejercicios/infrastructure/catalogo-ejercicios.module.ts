import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EjercicioQueryService } from '../application/queries/ejercicio-query.service';
import { ActualizarEjercicioUseCase } from '../application/use-cases/actualizar-ejercicio.use-case';
import { CrearCategoriaUseCase } from '../application/use-cases/crear-categoria.use-case';
import { CrearEjercicioUseCase } from '../application/use-cases/crear-ejercicio.use-case';
import { EliminarCategoriaUseCase } from '../application/use-cases/eliminar-categoria.use-case';
import { EliminarEjercicioUseCase } from '../application/use-cases/eliminar-ejercicio.use-case';
import { ReactivarCategoriaUseCase } from '../application/use-cases/reactivar-categoria.use-case';
import { ReactivarEjercicioUseCase } from '../application/use-cases/reactivar-ejercicio.use-case';
import { EjercicioValidator } from '../application/validators/ejercicio.validator';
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
    // Queries
    EjercicioQueryService,
    // Validators
    EjercicioValidator,
    // Use Cases — Ejercicio
    CrearEjercicioUseCase,
    ActualizarEjercicioUseCase,
    EliminarEjercicioUseCase,
    ReactivarEjercicioUseCase,
    // Use Cases — Categoría
    CrearCategoriaUseCase,
    EliminarCategoriaUseCase,
    ReactivarCategoriaUseCase,
    // Repositories
    {
      provide: EJERCICIO_REPOSITORY,
      useClass: EjercicioTypeOrmRepository,
    },
    {
      provide: CATEGORIA_EJERCICIO_REPOSITORY,
      useClass: CategoriaEjercicioTypeOrmRepository,
    },
  ],
  exports: [EJERCICIO_REPOSITORY, CATEGORIA_EJERCICIO_REPOSITORY, EjercicioQueryService],
})
export class CatalogoEjerciciosModule {}
