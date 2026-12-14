import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import { CreateHorarioDto, CreateReservaTurnoDto } from '../../application/dto/horario.dto';
import { HorarioQueryService } from '../../application/queries/horario-query.service';
import { CancelarTurnoUseCase } from '../../application/use-cases/cancelar-turno.use-case';
import { CrearHorarioUseCase } from '../../application/use-cases/crear-horario.use-case';
import { EliminarHorarioUseCase } from '../../application/use-cases/eliminar-horario.use-case';
import { PedirTurnoUseCase } from '../../application/use-cases/pedir-turno.use-case';

@ApiTags('Gestión de Horarios')
@ApiBearerAuth()
@Controller('horarios')
export class HorariosController {
  constructor(
    private readonly queryService: HorarioQueryService,
    private readonly crearUseCase: CrearHorarioUseCase,
    private readonly eliminarUseCase: EliminarHorarioUseCase,
    private readonly pedirTurnoUseCase: PedirTurnoUseCase,
    private readonly cancelarTurnoUseCase: CancelarTurnoUseCase,
  ) {}

  @Get()
  listar(@CurrentUser() user: AuthUser) {
    return this.queryService.listarDisponibilidad(user);
  }

  @Get('reservas')
  listarReservas(@CurrentUser() user: AuthUser) {
    return this.queryService.listarReservas(user);
  }

  @Roles('DEPORTISTA')
  @Post('reservas')
  pedirTurno(@Body() dto: CreateReservaTurnoDto, @CurrentUser() user: AuthUser) {
    return this.pedirTurnoUseCase.execute(dto, user);
  }

  @Delete('reservas/:id')
  cancelarTurno(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.cancelarTurnoUseCase.execute(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateHorarioDto, @CurrentUser() user: AuthUser) {
    return this.crearUseCase.execute(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.eliminarUseCase.execute(id, user);
  }
}
