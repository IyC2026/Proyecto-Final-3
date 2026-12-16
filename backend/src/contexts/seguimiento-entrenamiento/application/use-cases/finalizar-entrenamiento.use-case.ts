import { Inject, Injectable } from '@nestjs/common';
import {
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  ENTRENAMIENTO_REPOSITORY,
  IEntrenamientoRepository,
} from '../../domain/entrenamiento.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { ActualizarEntrenamientoDto } from '../dto/entrenamiento.dto';
import { RegistrosEjercicioFactory } from '../factories/registros-ejercicio.factory';
import { EntrenamientoMapper } from '../mappers/entrenamiento.mapper';
import { RegistroEjercicioValidator } from '../../infrastructure/validators/registro-ejercicio.validator';

@Injectable()
export class FinalizarEntrenamientoUseCase {
  constructor(
    @Inject(ENTRENAMIENTO_REPOSITORY)
    private readonly entrenamientoRepo: IEntrenamientoRepository,
    private readonly registrosFactory: RegistrosEjercicioFactory,
    private readonly registrosValidator: RegistroEjercicioValidator,
  ) {}

  async execute(id: number, dto: ActualizarEntrenamientoDto, actor: ActorContext) {
    const sesion = await this.entrenamientoRepo.findById(id);
    if (!sesion) {
      throw new EntityNotFoundDomainException('El entrenamiento no existe.');
    }
    if (sesion.entrenadorId !== actor.id && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo el entrenador responsable puede finalizar esta sesión (R18).',
      );
    }

    const ejerciciosValidados = await this.registrosValidator.validarEjerciciosActivos(
      dto.registros.map((registro) => registro.ejercicio_id),
    );
    const registros = this.registrosFactory.crear(dto.registros, ejerciciosValidados);
    sesion.finalizar(dto.observaciones ?? sesion.observaciones, registros);
    const guardada = await this.entrenamientoRepo.save(sesion);
    return EntrenamientoMapper.toDto(guardada);
  }
}
