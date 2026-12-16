import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../domain/rutina.domain';
import { RutinaAccesoValidator } from '../../domain/validators/rutina-acceso.validator';
import { ActorContext } from '../../../../shared/application/actor-context';
import { UpdateAdaptacionDto } from '../dto/rutina.dto';
import { EjerciciosPlanificadosFactory } from '../factories/ejercicios-planificados.factory';
import { RutinaMapper } from '../mappers/rutina.mapper';
import { EjercicioPlanificadoValidator } from '../../infrastructure/validators/ejercicio-planificado.validator';

@Injectable()
export class ActualizarAdaptacionUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    private readonly ejerciciosFactory: EjerciciosPlanificadosFactory,
    private readonly ejerciciosValidator: EjercicioPlanificadoValidator,
  ) {}

  async execute(adaptacionId: number, dto: UpdateAdaptacionDto, actor: ActorContext) {
    const adaptacion = await this.rutinaRepo.findAdaptacionById(adaptacionId);
    if (!adaptacion) {
      throw new EntityNotFoundDomainException('La adaptación individual no existe.');
    }
    RutinaAccesoValidator.validarAccesoEscritura(
      adaptacion,
      actor.id,
      actor.rol,
      'Solo el entrenador responsable puede modificar esta adaptación (R2, R10).',
    );

    const ejerciciosValidados = await this.ejerciciosValidator.validarEjerciciosActivos(
      dto.ejercicios.map((item) => item.ejercicio_id),
    );
    const ejercicios = this.ejerciciosFactory.crear(dto.ejercicios, ejerciciosValidados);
    adaptacion.actualizar(ejercicios, dto.notas);
    const guardada = await this.rutinaRepo.saveAdaptacion(adaptacion);
    return RutinaMapper.adaptacionToDto(guardada);
  }
}
