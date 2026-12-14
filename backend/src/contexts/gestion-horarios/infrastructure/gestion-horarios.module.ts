import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesoUsuariosModule } from '../../acceso-usuarios/infrastructure/acceso-usuarios.module';
import { GestionDeportistasModule } from '../../gestion-deportistas/infrastructure/gestion-deportistas.module';
import { HorarioQueryService } from '../application/queries/horario-query.service';
import { CancelarTurnoUseCase } from '../application/use-cases/cancelar-turno.use-case';
import { CrearHorarioUseCase } from '../application/use-cases/crear-horario.use-case';
import { EliminarHorarioUseCase } from '../application/use-cases/eliminar-horario.use-case';
import { PedirTurnoUseCase } from '../application/use-cases/pedir-turno.use-case';
import { HORARIO_REPOSITORY, RESERVA_TURNO_REPOSITORY } from '../domain/horario.domain';
import { HorariosController } from './controllers/horarios.controller';
import { HorarioOrmEntity, ReservaTurnoOrmEntity } from './persistence/horario.orm-entity';
import {
  HorarioTypeOrmRepository,
  ReservaTurnoTypeOrmRepository,
} from './persistence/horario.typeorm-repository';
import { HorarioValidator } from './validators/horario.validator';

@Module({
  imports: [
    TypeOrmModule.forFeature([HorarioOrmEntity, ReservaTurnoOrmEntity]),
    AccesoUsuariosModule,
    GestionDeportistasModule,
  ],
  controllers: [HorariosController],
  providers: [
    // Queries
    HorarioQueryService,
    // Validators
    HorarioValidator,
    // Use Cases
    CrearHorarioUseCase,    EliminarHorarioUseCase,
    PedirTurnoUseCase,
    CancelarTurnoUseCase,
    // Repositories
    {
      provide: HORARIO_REPOSITORY,
      useClass: HorarioTypeOrmRepository,
    },
    {
      provide: RESERVA_TURNO_REPOSITORY,
      useClass: ReservaTurnoTypeOrmRepository,
    },
  ],
  exports: [HORARIO_REPOSITORY, RESERVA_TURNO_REPOSITORY, HorarioQueryService],
})
export class GestionHorariosModule {}
