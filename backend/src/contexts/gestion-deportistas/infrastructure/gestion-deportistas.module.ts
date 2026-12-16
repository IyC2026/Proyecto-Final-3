import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesoUsuariosModule } from '../../acceso-usuarios/infrastructure/acceso-usuarios.module';
import { DeportistaQueryService } from '../application/queries/deportista-query.service';
import { ActualizarDeportistaUseCase } from '../application/use-cases/actualizar-deportista.use-case';
import { CambiarPasswordDeportistaUseCase } from '../application/use-cases/cambiar-password-deportista.use-case';
import { CrearDeportistaUseCase } from '../application/use-cases/crear-deportista.use-case';
import { DesvincularDeportistaUseCase } from '../application/use-cases/desvincular-deportista.use-case';
import { ReactivarDeportistaUseCase } from '../application/use-cases/reactivar-deportista.use-case';
import { DEPORTISTA_REPOSITORY } from '../domain/deportista.domain';
import { DeportistasController } from './controllers/deportistas.controller';
import { DeportistaOrmEntity } from './persistence/deportista.orm-entity';
import { DeportistaTypeOrmRepository } from './persistence/deportista.typeorm-repository';
import { DeportistaValidator } from './validators/deportista.validator';

@Module({
  imports: [TypeOrmModule.forFeature([DeportistaOrmEntity]), AccesoUsuariosModule],
  controllers: [DeportistasController],
  providers: [
    // Queries
    DeportistaQueryService,
    // Validators
    DeportistaValidator,
    // Use Cases
    CrearDeportistaUseCase,
    ActualizarDeportistaUseCase,
    DesvincularDeportistaUseCase,
    ReactivarDeportistaUseCase,
    CambiarPasswordDeportistaUseCase,
    // Repository
    {
      provide: DEPORTISTA_REPOSITORY,
      useClass: DeportistaTypeOrmRepository,
    },
  ],
  exports: [DEPORTISTA_REPOSITORY, DeportistaQueryService],
})
export class GestionDeportistasModule {}
