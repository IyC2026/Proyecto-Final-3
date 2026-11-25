import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GestionAlumnosModule } from '../../gestion-alumnos/infrastructure/gestion-alumnos.module';
import { HorarioService } from '../application/services/horario.service';
import { HORARIO_REPOSITORY } from '../domain/horario.domain';
import { HorariosController } from './controllers/horarios.controller';
import { HorarioOrmEntity } from './persistence/horario.orm-entity';
import { HorarioTypeOrmRepository } from './persistence/horario.typeorm-repository';

@Module({
  imports: [TypeOrmModule.forFeature([HorarioOrmEntity]), GestionAlumnosModule],
  controllers: [HorariosController],
  providers: [
    HorarioService,
    {
      provide: HORARIO_REPOSITORY,
      useClass: HorarioTypeOrmRepository,
    },
  ],
  exports: [HORARIO_REPOSITORY, HorarioService],
})
export class GestionHorariosModule {}
