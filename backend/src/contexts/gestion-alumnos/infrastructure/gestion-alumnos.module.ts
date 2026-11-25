import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesoUsuariosModule } from '../../acceso-usuarios/infrastructure/acceso-usuarios.module';
import { AlumnoService } from '../application/services/alumno.service';
import { DEPORTISTA_REPOSITORY } from '../domain/deportista.domain';
import { AlumnosController } from './controllers/alumnos.controller';
import { DeportistaOrmEntity } from './persistence/deportista.orm-entity';
import { DeportistaTypeOrmRepository } from './persistence/deportista.typeorm-repository';

@Module({
  imports: [TypeOrmModule.forFeature([DeportistaOrmEntity]), AccesoUsuariosModule],
  controllers: [AlumnosController],
  providers: [
    AlumnoService,
    {
      provide: DEPORTISTA_REPOSITORY,
      useClass: DeportistaTypeOrmRepository,
    },
  ],
  exports: [DEPORTISTA_REPOSITORY, AlumnoService],
})
export class GestionAlumnosModule {}
