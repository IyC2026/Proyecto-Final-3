import {
  Body,
  Controller,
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
  CreateDeportistaDto,
  UpdateDeportistaDto,
  UpdateDeportistaPasswordDto,
} from '../../application/dto/deportista.dto';
import { DeportistaService } from '../../application/services/deportista.service';

@ApiTags('Gestión de Deportistas')
@ApiBearerAuth()
@Controller('deportistas')
export class DeportistasController {
  constructor(private readonly deportistaService: DeportistaService) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get()
  listar(
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivos') incluirInactivos?: string,
  ) {
    return this.deportistaService.listarPorEntrenador(user, incluirInactivos === 'true');
  }

  @Roles('DEPORTISTA')
  @Get('mi-perfil')
  miPerfil(@CurrentUser() user: AuthUser) {
    return this.deportistaService.obtenerMiPerfil(user);
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.deportistaService.obtenerPorId(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateDeportistaDto, @CurrentUser() user: AuthUser) {
    return this.deportistaService.crear(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeportistaDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.deportistaService.actualizar(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/desvincular')
  desvincular(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.deportistaService.desvincular(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.deportistaService.reactivar(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/password')
  cambiarPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeportistaPasswordDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.deportistaService.cambiarPassword(id, dto.password, user);
  }
}
