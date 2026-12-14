import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import {
  EjercicioPlanificado,
  IRutinaRepository,
  RUTINA_REPOSITORY,
} from '../../domain/rutina.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { AdaptarRutinaDto } from '../dto/rutina.dto';
import { EjerciciosPlanificadosFactory } from '../factories/ejercicios-planificados.factory';
import { RutinaMapper } from '../mappers/rutina.mapper';
import { EjercicioPlanificadoValidator } from '../../infrastructure/validators/ejercicio-planificado.validator';

@Injectable()
export class AdaptarRutinaUseCase {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    private readonly ejerciciosFactory: EjerciciosPlanificadosFactory,
    private readonly ejerciciosValidator: EjercicioPlanificadoValidator,
  ) {}

  async execute(rutinaBaseId: number, dto: AdaptarRutinaDto, actor: ActorContext) {
    const rutinaBase = await this.rutinaRepo.findById(rutinaBaseId);
    if (!rutinaBase || !rutinaBase.activo) {
      throw new EntityNotFoundDomainException('La rutina base no existe o fue eliminada (R9).');
    }
    if (rutinaBase.entrenadorId !== actor.id && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No tiene permisos sobre esta rutina.');
    }

    const deportista = await this.deportistaRepo.findById(dto.deportista_id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe (R9).');
    }
    if (!deportista.perteneceAEntrenador(actor.id) && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo puede asignar rutinas a sus propios deportistas (R2).',
      );
    }
    if (!deportista.activo) {
      throw new BusinessRuleViolationException(
        'No se puede asignar una rutina a un deportista desvinculado.',
      );
    }

    let ejerciciosAdaptados: EjercicioPlanificado[] | undefined;
    if (dto.ejercicios) {
      const ejerciciosValidados = await this.ejerciciosValidator.validarEjerciciosActivos(
        dto.ejercicios.map((item) => item.ejercicio_id),
      );
      ejerciciosAdaptados = this.ejerciciosFactory.crear(dto.ejercicios, ejerciciosValidados);
    }

    const activasPrevias = await this.rutinaRepo.findAdaptacionesByDeportistaId(
      deportista.id!,
      false,
    );
    for (const previa of activasPrevias) {
      previa.desasignar();
      await this.rutinaRepo.saveAdaptacion(previa);
    }

    const adaptacion = rutinaBase.adaptarParaDeportista(
      deportista.id!,
      ejerciciosAdaptados,
      dto.notas,
    );
    const guardada = await this.rutinaRepo.saveAdaptacion(adaptacion);
    return RutinaMapper.adaptacionToDto(guardada);
  }
}
