import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { RUTINA_REPOSITORY, IRutinaRepository } from '../../domain/rutina.domain';
import { RutinaAccesoValidator } from '../../domain/validators/rutina-acceso.validator';
import { ActorContext } from '../../../../shared/application/actor-context';
import { CreateRutinaDto } from '../dto/rutina.dto';
import { EjerciciosPlanificadosFactory } from '../factories/ejercicios-planificados.factory';
import { RutinaMapper } from '../mappers/rutina.mapper';
import { EjercicioPlanificadoValidator } from '../../infrastructure/validators/ejercicio-planificado.validator';

@Injectable()
export class ActualizarRutinaUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    private readonly ejerciciosFactory: EjerciciosPlanificadosFactory,
    private readonly ejerciciosValidator: EjercicioPlanificadoValidator,
  ) {}

  async execute(id: number, dto: CreateRutinaDto, actor: ActorContext) {
    const rutina = await this.rutinaRepo.findById(id);
    if (!rutina) {
      throw new EntityNotFoundDomainException('La rutina no existe.');
    }
    RutinaAccesoValidator.validarAccesoEscritura(
      rutina,
      actor.id,
      actor.rol,
      'No puede modificar rutinas de otro entrenador.',
    );

    const ejerciciosValidados = await this.ejerciciosValidator.validarEjerciciosActivos(
      dto.ejercicios.map((item) => item.ejercicio_id),
    );
    const ejercicios = this.ejerciciosFactory.crear(dto.ejercicios, ejerciciosValidados);
    rutina.actualizar(dto.nombre, dto.descripcion ?? '', ejercicios);
    const guardada = await this.rutinaRepo.save(rutina);
    return RutinaMapper.toDto(guardada);
  }
}
