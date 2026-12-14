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
import { DeportistaQueryService } from '../../application/queries/deportista-query.service';
import { ActualizarDeportistaUseCase } from '../../application/use-cases/actualizar-deportista.use-case';
import { CambiarPasswordDeportistaUseCase } from '../../application/use-cases/cambiar-password-deportista.use-case';
import { CrearDeportistaUseCase } from '../../application/use-cases/crear-deportista.use-case';
import { DesvincularDeportistaUseCase } from '../../application/use-cases/desvincular-deportista.use-case';
import { ReactivarDeportistaUseCase } from '../../application/use-cases/reactivar-deportista.use-case';

@ApiTags('Gestión de Deportistas')
@ApiBearerAuth()
@Controller('deportistas')
export class DeportistasController {
  constructor(
    private readonly queryService: DeportistaQueryService,
    private readonly crearUseCase: CrearDeportistaUseCase,
    private readonly actualizarUseCase: ActualizarDeportistaUseCase,
    private readonly desvincularUseCase: DesvincularDeportistaUseCase,
    private readonly reactivarUseCase: ReactivarDeportistaUseCase,
    private readonly cambiarPasswordUseCase: CambiarPasswordDeportistaUseCase,
  ) {}

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Get()
  listar(
    @CurrentUser() user: AuthUser,
    @Query('incluir_inactivos') incluirInactivos?: string,
  ) {
    return this.queryService.listarPorEntrenador(user, incluirInactivos === 'true');
  }

  @Roles('DEPORTISTA')
  @Get('mi-perfil')
  miPerfil(@CurrentUser() user: AuthUser) {
    return this.queryService.obtenerMiPerfil(user);
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.queryService.obtenerPorId(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateDeportistaDto, @CurrentUser() user: AuthUser) {
    return this.crearUseCase.execute(dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeportistaDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.actualizarUseCase.execute(id, dto, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/desvincular')
  desvincular(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.desvincularUseCase.execute(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.reactivarUseCase.execute(id, user);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/password')
  cambiarPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeportistaPasswordDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.cambiarPasswordUseCase.execute(id, dto.password, user);
  }
}
