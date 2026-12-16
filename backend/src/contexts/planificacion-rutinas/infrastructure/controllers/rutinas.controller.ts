import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import { Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import {
  AdaptarRutinaDto,
  CreateRutinaDto,
  UpdateAdaptacionDto,
} from '../../application/dto/rutina.dto';
import { RutinaQueryService } from '../../application/queries/rutina-query.service';
import { ActualizarAdaptacionUseCase } from '../../application/use-cases/actualizar-adaptacion.use-case';
import { ActualizarRutinaUseCase } from '../../application/use-cases/actualizar-rutina.use-case';
import { AdaptarRutinaUseCase } from '../../application/use-cases/adaptar-rutina.use-case';
import { CrearRutinaUseCase } from '../../application/use-cases/crear-rutina.use-case';
import { DesasignarAdaptacionUseCase } from '../../application/use-cases/desasignar-adaptacion.use-case';
import { EliminarRutinaUseCase } from '../../application/use-cases/eliminar-rutina.use-case';
import { ReactivarRutinaUseCase } from '../../application/use-cases/reactivar-rutina.use-case';
import { ReasignarAdaptacionUseCase } from '../../application/use-cases/reasignar-adaptacion.use-case';

@ApiTags('Planificación de Rutinas (Core)')
@ApiBearerAuth()
@Controller('rutinas')
export class RutinasController {
  constructor(
    private readonly queryService: RutinaQueryService,
    private readonly crearRutinaUseCase: CrearRutinaUseCase,
    private readonly actualizarRutinaUseCase: ActualizarRutinaUseCase,
    private readonly eliminarRutinaUseCase: EliminarRutinaUseCase,
    private readonly reactivarRutinaUseCase: ReactivarRutinaUseCase,
    private readonly adaptarRutinaUseCase: AdaptarRutinaUseCase,
    private readonly actualizarAdaptacionUseCase: ActualizarAdaptacionUseCase,
    private readonly desasignarAdaptacionUseCase: DesasignarAdaptacionUseCase,
    private readonly reasignarAdaptacionUseCase: ReasignarAdaptacionUseCase,
  ) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get()
  listar(
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivas') incluirInactivas?: string,
  ) {
    return this.queryService.listarPorEntrenador(user, incluirInactivas === 'true');
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateRutinaDto, @CurrentUser() user: AuthUser) {
    return this.crearRutinaUseCase.execute(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateRutinaDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.actualizarRutinaUseCase.execute(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.eliminarRutinaUseCase.execute(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.reactivarRutinaUseCase.execute(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post(':id/adaptar')
  adaptar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdaptarRutinaDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.adaptarRutinaUseCase.execute(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put('adaptaciones/:adaptacionId')
  actualizarAdaptacion(
    @Param('adaptacionId', ParseIntPipe) adaptacionId: number,
    @Body() dto: UpdateAdaptacionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.actualizarAdaptacionUseCase.execute(adaptacionId, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch('adaptaciones/:adaptacionId/desasignar')
  desasignarAdaptacion(
    @Param('adaptacionId', ParseIntPipe) adaptacionId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.desasignarAdaptacionUseCase.execute(adaptacionId, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch('adaptaciones/:adaptacionId/reasignar')
  reasignarAdaptacion(
    @Param('adaptacionId', ParseIntPipe) adaptacionId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reasignarAdaptacionUseCase.execute(adaptacionId, user);
  }

  @Get('deportista/:deportistaId')
  listarPorDeportista(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivas') incluirInactivas?: string,
  ) {
    return this.queryService.listarPorDeportista(
      deportistaId,
      user,
      incluirInactivas === 'true',
    );
  }
}
