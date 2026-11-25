import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import {
  ActualizarEntrenamientoDto,
  IniciarEntrenamientoDto,
  RegistrarEntrenamientoDto,
} from '../../application/dto/entrenamiento.dto';
import { EntrenamientoService } from '../../application/services/entrenamiento.service';

@ApiTags('Seguimiento del Entrenamiento (Core)')
@ApiBearerAuth()
@Controller('entrenamientos')
export class EntrenamientosController {
  constructor(private readonly entrenamientoService: EntrenamientoService) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post('iniciar')
  iniciar(@Body() dto: IniciarEntrenamientoDto, @CurrentUser() user: AuthUser) {
    return this.entrenamientoService.iniciar(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post(':id/finalizar')
  finalizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarEntrenamientoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.entrenamientoService.finalizar(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  registrar(@Body() dto: RegistrarEntrenamientoDto, @CurrentUser() user: AuthUser) {
    return this.entrenamientoService.registrar(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarEntrenamientoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.entrenamientoService.actualizar(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get('deportista/:deportistaId/en-progreso')
  enProgreso(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.entrenamientoService.listarEnProgreso(deportistaId, user);
  }

  @Get('deportista/:deportistaId/historial')
  historial(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.entrenamientoService.consultarHistorial(deportistaId, user);
  }

  @Get('deportista/:deportistaId/evolucion')
  evolucion(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
    @Query('ejercicio_id') ejercicioId?: string,
  ) {
    const parsedEjercicioId = ejercicioId !== undefined && ejercicioId !== '' ? Number(ejercicioId) : undefined;
    return this.entrenamientoService.consultarEvolucion(deportistaId, user, parsedEjercicioId);
  }
}
