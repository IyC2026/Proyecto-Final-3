import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../domain/deportista.domain';
import { UpdateDeportistaDto } from '../dto/deportista.dto';
import { DeportistaMapper } from '../mappers/deportista.mapper';

@Injectable()
export class ActualizarDeportistaUseCase {
  constructor(
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async execute(id: number, dto: UpdateDeportistaDto, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Un personal trainer solo puede gestionar a sus propios deportistas (R2).',
      );
    }
    deportista.actualizarDatos(dto.nombre, dto.objetivo);
    const actualizado = await this.deportistaRepo.save(deportista);
    return DeportistaMapper.toDto(actualizado);
  }
}
