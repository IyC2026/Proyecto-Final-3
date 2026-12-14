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
import { EntrenamientoQueryService } from '../../application/queries/entrenamiento-query.service';
import { ActualizarEntrenamientoUseCase } from '../../application/use-cases/actualizar-entrenamiento.use-case';
import { FinalizarEntrenamientoUseCase } from '../../application/use-cases/finalizar-entrenamiento.use-case';
import { IniciarEntrenamientoUseCase } from '../../application/use-cases/iniciar-entrenamiento.use-case';
import { RegistrarEntrenamientoUseCase } from '../../application/use-cases/registrar-entrenamiento.use-case';

@ApiTags('Seguimiento del Entrenamiento (Core)')
@ApiBearerAuth()
@Controller('entrenamientos')
export class EntrenamientosController {
  constructor(
    private readonly queryService: EntrenamientoQueryService,
    private readonly iniciarUseCase: IniciarEntrenamientoUseCase,
    private readonly finalizarUseCase: FinalizarEntrenamientoUseCase,
    private readonly registrarUseCase: RegistrarEntrenamientoUseCase,
    private readonly actualizarUseCase: ActualizarEntrenamientoUseCase,
  ) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post('iniciar')
  iniciar(@Body() dto: IniciarEntrenamientoDto, @CurrentUser() user: AuthUser) {
    return this.iniciarUseCase.execute(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post(':id/finalizar')
  finalizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarEntrenamientoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.finalizarUseCase.execute(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  registrar(@Body() dto: RegistrarEntrenamientoDto, @CurrentUser() user: AuthUser) {
    return this.registrarUseCase.execute(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarEntrenamientoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.actualizarUseCase.execute(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get('deportista/:deportistaId/en-progreso')
  enProgreso(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queryService.listarEnProgreso(deportistaId, user);
  }

  @Get('deportista/:deportistaId/historial')
  historial(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queryService.consultarHistorial(deportistaId, user);
  }

  @Get('deportista/:deportistaId/evolucion')
  evolucion(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
    @Query('ejercicio_id') ejercicioId?: string,
  ) {
    const parsedEjercicioId = ejercicioId !== undefined && ejercicioId !== '' ? Number(ejercicioId) : undefined;
    return this.queryService.consultarEvolucion(deportistaId, user, parsedEjercicioId);
  }
}
