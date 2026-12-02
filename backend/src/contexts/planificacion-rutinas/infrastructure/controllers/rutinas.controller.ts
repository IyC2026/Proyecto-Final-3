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
import { RutinaService } from '../../application/services/rutina.service';

@ApiTags('Planificación de Rutinas (Core)')
@ApiBearerAuth()
@Controller('rutinas')
export class RutinasController {
  constructor(private readonly rutinaService: RutinaService) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get()
  listar(
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivas') incluirInactivas?: string,
  ) {
    return this.rutinaService.listarPorEntrenador(user, incluirInactivas === 'true');
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateRutinaDto, @CurrentUser() user: AuthUser) {
    return this.rutinaService.crear(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateRutinaDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.rutinaService.actualizar(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rutinaService.eliminar(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rutinaService.reactivar(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post(':id/adaptar')
  adaptar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdaptarRutinaDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.rutinaService.adaptarYAsignar(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put('adaptaciones/:adaptacionId')
  actualizarAdaptacion(
    @Param('adaptacionId', ParseIntPipe) adaptacionId: number,
    @Body() dto: UpdateAdaptacionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.rutinaService.actualizarAdaptacion(adaptacionId, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch('adaptaciones/:adaptacionId/desasignar')
  desasignarAdaptacion(
    @Param('adaptacionId', ParseIntPipe) adaptacionId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.rutinaService.desasignarAdaptacion(adaptacionId, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch('adaptaciones/:adaptacionId/reasignar')
  reasignarAdaptacion(
    @Param('adaptacionId', ParseIntPipe) adaptacionId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.rutinaService.reasignarAdaptacion(adaptacionId, user);
  }

  @Get('deportista/:deportistaId')
  listarPorDeportista(
    @Param('deportistaId', ParseIntPipe) deportistaId: number,
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivas') incluirInactivas?: string,
  ) {
    return this.rutinaService.listarPorDeportista(
      deportistaId,
      user,
      incluirInactivas === 'true',
    );
  }
}
