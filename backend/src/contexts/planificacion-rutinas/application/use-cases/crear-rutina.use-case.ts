import { Inject, Injectable } from '@nestjs/common';
import { RUTINA_REPOSITORY, IRutinaRepository, Rutina } from '../../domain/rutina.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { CreateRutinaDto } from '../dto/rutina.dto';
import { EjerciciosPlanificadosFactory } from '../factories/ejercicios-planificados.factory';
import { RutinaMapper } from '../mappers/rutina.mapper';
import { EjercicioPlanificadoValidator } from '../../infrastructure/validators/ejercicio-planificado.validator';

@Injectable()
export class CrearRutinaUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    private readonly ejerciciosFactory: EjerciciosPlanificadosFactory,
    private readonly ejerciciosValidator: EjercicioPlanificadoValidator,
  ) {}

  async execute(dto: CreateRutinaDto, actor: ActorContext) {
    const ejerciciosValidados = await this.ejerciciosValidator.validarEjerciciosActivos(
      dto.ejercicios.map((item) => item.ejercicio_id),
    );
    const ejercicios = this.ejerciciosFactory.crear(dto.ejercicios, ejerciciosValidados);
    const rutina = Rutina.crear({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      entrenadorId: actor.id,
      esBase: true,
      ejercicios,
    });
    const guardada = await this.rutinaRepo.save(rutina);
    return RutinaMapper.toDto(guardada);
  }
}
