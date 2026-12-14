import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { ActorContext } from '../../../../shared/application/actor-context';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../domain/deportista.domain';
import { DeportistaAccesoValidator } from '../../domain/validators/deportista-acceso.validator';
import { UpdateDeportistaDto } from '../dto/deportista.dto';
import { DeportistaMapper } from '../mappers/deportista.mapper';

@Injectable()
export class ActualizarDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async execute(id: number, dto: UpdateDeportistaDto, trainer: ActorContext) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    DeportistaAccesoValidator.validarAccesoEscritura(deportista, trainer.id, trainer.rol);
    deportista.actualizarDatos(dto.nombre, dto.objetivo);
    const actualizado = await this.deportistaRepo.save(deportista);
    return DeportistaMapper.toDto(actualizado);
  }
}
