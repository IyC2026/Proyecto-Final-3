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
import { Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import {
  CreateCategoriaEjercicioDto,
  CreateEjercicioDto,
  UpdateEjercicioDto,
} from '../../application/dto/ejercicio.dto';
import { EjercicioQueryService } from '../../application/queries/ejercicio-query.service';
import { ActualizarEjercicioUseCase } from '../../application/use-cases/actualizar-ejercicio.use-case';
import { CrearCategoriaUseCase } from '../../application/use-cases/crear-categoria.use-case';
import { CrearEjercicioUseCase } from '../../application/use-cases/crear-ejercicio.use-case';
import { EliminarCategoriaUseCase } from '../../application/use-cases/eliminar-categoria.use-case';
import { EliminarEjercicioUseCase } from '../../application/use-cases/eliminar-ejercicio.use-case';
import { ReactivarCategoriaUseCase } from '../../application/use-cases/reactivar-categoria.use-case';
import { ReactivarEjercicioUseCase } from '../../application/use-cases/reactivar-ejercicio.use-case';

@ApiTags('Catálogo de Ejercicios')
@ApiBearerAuth()
@Controller('ejercicios')
export class EjerciciosController {
  constructor(
    private readonly queryService: EjercicioQueryService,
    private readonly crearUseCase: CrearEjercicioUseCase,
    private readonly actualizarUseCase: ActualizarEjercicioUseCase,
    private readonly eliminarUseCase: EliminarEjercicioUseCase,
    private readonly reactivarUseCase: ReactivarEjercicioUseCase,
    private readonly crearCategoriaUseCase: CrearCategoriaUseCase,
    private readonly eliminarCategoriaUseCase: EliminarCategoriaUseCase,
    private readonly reactivarCategoriaUseCase: ReactivarCategoriaUseCase,
  ) {}

  // — Categorías —

  @Get('categorias')
  listarCategorias(@Query('incluir_inactivas') incluirInactivas?: string) {
    return this.queryService.listarCategorias(incluirInactivas === 'true');
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post('categorias')
  crearCategoria(@Body() dto: CreateCategoriaEjercicioDto) {
    return this.crearCategoriaUseCase.execute(dto);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete('categorias/:id')
  eliminarCategoria(@Param('id', ParseIntPipe) id: number) {
    return this.eliminarCategoriaUseCase.execute(id);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch('categorias/:id/reactivar')
  reactivarCategoria(@Param('id', ParseIntPipe) id: number) {
    return this.reactivarCategoriaUseCase.execute(id);
  }

  // — Ejercicios —

  @Get()
  listar(@Query('incluir_inactivos') incluirInactivos?: string) {
    return this.queryService.listar(incluirInactivos === 'true');
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.queryService.obtener(id);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateEjercicioDto) {
    return this.crearUseCase.execute(dto);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEjercicioDto) {
    return this.actualizarUseCase.execute(id, dto);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.eliminarUseCase.execute(id);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number) {
    return this.reactivarUseCase.execute(id);
  }
}
