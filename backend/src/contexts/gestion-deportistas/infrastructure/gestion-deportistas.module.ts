import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesoUsuariosModule } from '../../acceso-usuarios/infrastructure/acceso-usuarios.module';
import { DeportistaService } from '../application/services/deportista.service';
import { DEPORTISTA_REPOSITORY } from '../domain/deportista.domain';
import { DeportistasController } from './controllers/deportistas.controller';
import { DeportistaOrmEntity } from './persistence/deportista.orm-entity';
import { DeportistaTypeOrmRepository } from './persistence/deportista.typeorm-repository';

@Module({
  imports: [TypeOrmModule.forFeature([DeportistaOrmEntity]), AccesoUsuariosModule],
  controllers: [DeportistasController],
  providers: [
    DeportistaService,
    {
      provide: DEPORTISTA_REPOSITORY,
      useClass: DeportistaTypeOrmRepository,
    },
  ],
  exports: [DEPORTISTA_REPOSITORY, DeportistaService],
})
export class GestionDeportistasModule {}
