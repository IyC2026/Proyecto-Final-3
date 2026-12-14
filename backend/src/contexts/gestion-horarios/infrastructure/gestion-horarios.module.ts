import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesoUsuariosModule } from '../../acceso-usuarios/infrastructure/acceso-usuarios.module';
import { GestionDeportistasModule } from '../../gestion-deportistas/infrastructure/gestion-deportistas.module';
import { HorarioService } from '../application/services/horario.service';
import { HORARIO_REPOSITORY, RESERVA_TURNO_REPOSITORY } from '../domain/horario.domain';
import { HorariosController } from './controllers/horarios.controller';
import { HorarioOrmEntity, ReservaTurnoOrmEntity } from './persistence/horario.orm-entity';
import {
  HorarioTypeOrmRepository,
  ReservaTurnoTypeOrmRepository,
} from './persistence/horario.typeorm-repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([HorarioOrmEntity, ReservaTurnoOrmEntity]),
    AccesoUsuariosModule,
    GestionDeportistasModule,
  ],
  controllers: [HorariosController],
  providers: [
    HorarioService,
    {
      provide: HORARIO_REPOSITORY,
      useClass: HorarioTypeOrmRepository,
    },
    {
      provide: RESERVA_TURNO_REPOSITORY,
      useClass: ReservaTurnoTypeOrmRepository,
    },
  ],
  exports: [HORARIO_REPOSITORY, RESERVA_TURNO_REPOSITORY, HorarioService],
})
export class GestionHorariosModule {}
