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
import { CreateAlumnoDto, UpdateAlumnoDto } from '../../application/dto/alumno.dto';
import { AlumnoService } from '../../application/services/alumno.service';

@ApiTags('Gestión de Alumnos')
@ApiBearerAuth()
@Controller('alumnos')
export class AlumnosController {
  constructor(private readonly alumnoService: AlumnoService) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get()
  listar(
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivos') incluirInactivos?: string,
  ) {
    return this.alumnoService.listarPorEntrenador(user, incluirInactivos === 'true');
  }

  @Roles('DEPORTISTA')
  @Get('mi-perfil')
  miPerfil(@CurrentUser() user: AuthUser) {
    return this.alumnoService.obtenerMiPerfil(user);
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.alumnoService.obtenerPorId(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateAlumnoDto, @CurrentUser() user: AuthUser) {
    return this.alumnoService.crear(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAlumnoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.alumnoService.actualizar(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/desvincular')
  desvincular(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.alumnoService.desvincular(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.alumnoService.reactivar(id, user);
  }
}
