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
import { EjercicioService } from '../../application/services/ejercicio.service';

@ApiTags('Catálogo de Ejercicios')
@ApiBearerAuth()
@Controller('ejercicios')
export class EjerciciosController {
  constructor(private readonly ejercicioService: EjercicioService) {}

  @Get('categorias')
  listarCategorias(@Query('incluir_inactivas') incluirInactivas?: string) {
    return this.ejercicioService.listarCategorias(incluirInactivas === 'true');
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post('categorias')
  crearCategoria(@Body() dto: CreateCategoriaEjercicioDto) {
    return this.ejercicioService.crearCategoria(dto);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete('categorias/:id')
  eliminarCategoria(@Param('id', ParseIntPipe) id: number) {
    return this.ejercicioService.eliminarCategoria(id);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch('categorias/:id/reactivar')
  reactivarCategoria(@Param('id', ParseIntPipe) id: number) {
    return this.ejercicioService.reactivarCategoria(id);
  }

  @Get()
  listar(@Query('incluir_inactivos') incluirInactivos?: string) {
    return this.ejercicioService.listar(incluirInactivos === 'true');
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.ejercicioService.obtener(id);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Post()
  crear(@Body() dto: CreateEjercicioDto) {
    return this.ejercicioService.crear(dto);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Put(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEjercicioDto) {
    return this.ejercicioService.actualizar(id, dto);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.ejercicioService.eliminar(id);
  }

  @Roles('PERSONAL_TRAINER', 'ADMIN')
  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number) {
    return this.ejercicioService.reactivar(id);
  }
}
