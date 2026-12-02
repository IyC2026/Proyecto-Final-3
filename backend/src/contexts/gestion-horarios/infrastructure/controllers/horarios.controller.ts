import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import { CreateHorarioDto, CreateReservaTurnoDto } from '../../application/dto/horario.dto';
import { HorarioService } from '../../application/services/horario.service';

@ApiTags('Gestión de Horarios')
@ApiBearerAuth()
@Controller('horarios')
export class HorariosController {
  constructor(private readonly horarioService: HorarioService) {}

  @Get()
  listar(@CurrentUser() user: AuthUser) {
    return this.horarioService.listarDisponibilidad(user);
  }

  @Get('reservas')
  listarReservas(@CurrentUser() user: AuthUser) {
    return this.horarioService.listarReservas(user);
  }

  @Roles('DEPORTISTA')
  @Post('reservas')
  pedirTurno(@Body() dto: CreateReservaTurnoDto, @CurrentUser() user: AuthUser) {
    return this.horarioService.pedirTurno(dto, user);
  }

  @Delete('reservas/:id')
  cancelarTurno(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.horarioService.cancelarTurno(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateHorarioDto, @CurrentUser() user: AuthUser) {
    return this.horarioService.crear(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.horarioService.eliminar(id, user);
  }
}
