import { Inject, Injectable } from '@nestjs/common';
import { EntityNotFoundDomainException } from '../../../../shared/domain/exceptions/domain.exception';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../../planificacion-rutinas/domain/rutina.domain';
import {
  ENTRENAMIENTO_REPOSITORY,
  EntrenamientoRealizado,
  IEntrenamientoRepository,
} from '../../domain/entrenamiento.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { IniciarEntrenamientoDto } from '../dto/entrenamiento.dto';
import { EntrenamientoMapper } from '../mappers/entrenamiento.mapper';
import { DeportistaEntrenamientoValidator } from '../../infrastructure/validators/deportista-entrenamiento.validator';

@Injectable()
export class IniciarEntrenamientoUseCase {
  constructor(
    @Inject(ENTRENAMIENTO_REPOSITORY)
    private readonly entrenamientoRepo: IEntrenamientoRepository,
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    private readonly deportistaValidator: DeportistaEntrenamientoValidator,
  ) {}

  async execute(dto: IniciarEntrenamientoDto, actor: ActorContext) {
    const deportista = await this.deportistaValidator.validarActivoParaEntrenamiento(
      dto.deportista_id,
      actor,
    );

    let rutinaNombre: string | null = null;
    if (dto.rutina_id) {
      const rutina = await this.rutinaRepo.findById(dto.rutina_id);
      if (!rutina) {
        throw new EntityNotFoundDomainException('La rutina indicada no existe.');
      }
      rutinaNombre = rutina.nombre;
    }

    const sesion = EntrenamientoRealizado.iniciar({
      deportistaId: deportista.id!,
      entrenadorId: actor.id,
      rutinaId: dto.rutina_id ?? null,
      rutinaNombre,
      fecha: dto.fecha ?? new Date().toISOString(),
      observaciones: dto.observaciones,
    });
    const guardada = await this.entrenamientoRepo.save(sesion);
    return EntrenamientoMapper.toDto(guardada);
  }
}
