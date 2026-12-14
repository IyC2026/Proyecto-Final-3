import { Inject, Injectable } from '@nestjs/common';
import {
  EJERCICIO_REPOSITORY,
  Ejercicio,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { CreateEjercicioDto } from '../dto/ejercicio.dto';
import { EjercicioMapper } from '../mappers/ejercicio.mapper';
import { EjercicioValidator } from '../../infrastructure/validators/ejercicio.validator';

@Injectable()
export class CrearEjercicioUseCase {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
    private readonly validator: EjercicioValidator,
  ) {}

  async execute(dto: CreateEjercicioDto) {
    const categoria = await this.validator.validarCategoriaActiva(dto.grupo_muscular);
    const ejercicio = Ejercicio.crear({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      grupoMuscular: categoria.nombre,
    });
    const guardado = await this.ejercicioRepo.save(ejercicio);
    return EjercicioMapper.toDto(guardado);
  }
}
