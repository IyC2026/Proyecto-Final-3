import { Inject, Injectable } from '@nestjs/common';
import { IRutinaRepository, RUTINA_REPOSITORY } from '../../../planificacion-rutinas/domain/rutina.domain';
import {
  ENTRENAMIENTO_REPOSITORY,
  EntrenamientoRealizado,
  IEntrenamientoRepository,
} from '../../domain/entrenamiento.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { RegistrarEntrenamientoDto } from '../dto/entrenamiento.dto';
import { RegistrosEjercicioFactory } from '../factories/registros-ejercicio.factory';
import { EntrenamientoMapper } from '../mappers/entrenamiento.mapper';
import { DeportistaEntrenamientoValidator } from '../../infrastructure/validators/deportista-entrenamiento.validator';
import { RegistroEjercicioValidator } from '../../infrastructure/validators/registro-ejercicio.validator';

@Injectable()
export class RegistrarEntrenamientoUseCase {
  constructor(
    @Inject(ENTRENAMIENTO_REPOSITORY)
    private readonly entrenamientoRepo: IEntrenamientoRepository,
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    private readonly deportistaValidator: DeportistaEntrenamientoValidator,
    private readonly registrosFactory: RegistrosEjercicioFactory,
    private readonly registrosValidator: RegistroEjercicioValidator,
  ) {}

  async execute(dto: RegistrarEntrenamientoDto, actor: ActorContext) {
    const deportista = await this.deportistaValidator.validarActivoParaEntrenamiento(
      dto.deportista_id,
      actor,
    );

    let rutinaNombre: string | null = null;
    if (dto.rutina_id) {
      const rutina = await this.rutinaRepo.findById(dto.rutina_id);
      rutinaNombre = rutina ? rutina.nombre : null;
    }

    const ejerciciosValidados = await this.registrosValidator.validarEjerciciosActivos(
      dto.registros.map((registro) => registro.ejercicio_id),
    );
    const registros = this.registrosFactory.crear(dto.registros, ejerciciosValidados);
    const entrenamiento = EntrenamientoRealizado.registrar({
      deportistaId: deportista.id!,
      entrenadorId: actor.id,
      rutinaId: dto.rutina_id ?? null,
      rutinaNombre,
      fecha: dto.fecha,
      estado: dto.estado ?? 'REALIZADO',
      observaciones: dto.observaciones,
      registros,
    });
    const guardado = await this.entrenamientoRepo.save(entrenamiento);
    return EntrenamientoMapper.toDto(guardado);
  }
}
