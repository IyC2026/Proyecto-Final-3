import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import {
  EJERCICIO_REPOSITORY,
  IEjercicioRepository,
} from '../../domain/ejercicio.domain';
import { UpdateEjercicioDto } from '../dto/ejercicio.dto';
import { EjercicioMapper } from '../mappers/ejercicio.mapper';
import { EjercicioValidator } from '../../infrastructure/validators/ejercicio.validator';

@Injectable()
export class ActualizarEjercicioUseCase {
  constructor(
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
    private readonly validator: EjercicioValidator,
  ) {}

  async execute(id: number, dto: UpdateEjercicioDto) {
    const found = await this.ejercicioRepo.findById(id);
    if (!found) {
      throw new EntityNotFoundDomainException('El ejercicio no existe en el catálogo.');
    }
    let grupoCanonico: string | undefined;
    if (dto.grupo_muscular !== undefined) {
      const cat = await this.validator.validarCategoriaActiva(dto.grupo_muscular);
      grupoCanonico = cat.nombre;
    }
    found.actualizar({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      grupoMuscular: grupoCanonico,
    });
    const guardado = await this.ejercicioRepo.save(found);
    return EjercicioMapper.toDto(guardado);
  }
}
