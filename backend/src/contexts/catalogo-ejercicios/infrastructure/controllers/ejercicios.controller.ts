import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../../../shared/infrastructure/auth/roles.decorator';
import { CreateEjercicioDto, UpdateEjercicioDto } from '../../application/dto/ejercicio.dto';
import { EjercicioService } from '../../application/services/ejercicio.service';

@ApiTags('Catálogo de Ejercicios')
@ApiBearerAuth()
@Controller('ejercicios')
export class EjerciciosController {
  constructor(private readonly ejercicioService: EjercicioService) {}

  @Get()
  listar() {
    return this.ejercicioService.listar();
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
}
