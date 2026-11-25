import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { AuthUser } from '../../../../shared/infrastructure/auth/current-user.decorator';
import {
  EJERCICIO_REPOSITORY,
  IEjercicioRepository,
} from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import {
  DEPORTISTA_REPOSITORY,
  IDeportistaRepository,
} from '../../../gestion-alumnos/domain/deportista.domain';
import {
  AdaptacionIndividual,
  EjercicioPlanificado,
  IRutinaRepository,
  RUTINA_REPOSITORY,
  Rutina,
} from '../../domain/rutina.domain';
import {
  AdaptarRutinaDto,
  CreateRutinaDto,
  EjercicioPlanificadoDto,
  UpdateAdaptacionDto,
} from '../dto/rutina.dto';

@Injectable()
export class RutinaService {
  constructor(
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
  ) {}

  async listarPorEntrenador(actor: AuthUser) {
    const rutinas =
      actor.rol === 'ADMIN'
        ? await this.rutinaRepo.findAll()
        : await this.rutinaRepo.findByEntrenadorId(actor.id);
    return rutinas.map((r) => this.rutinaToSnakeCase(r));
  }

  async crear(dto: CreateRutinaDto, trainer: AuthUser) {
    const ejerciciosPlanificados = await this.construirEjerciciosPlanificados(dto.ejercicios);
    const rutina = Rutina.crear({
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      entrenadorId: trainer.id,
      esBase: true,
      ejercicios: ejerciciosPlanificados,
    });
    const guardada = await this.rutinaRepo.save(rutina);
    return this.rutinaToSnakeCase(guardada);
  }

  async actualizar(id: number, dto: CreateRutinaDto, trainer: AuthUser) {
    const rutina = await this.rutinaRepo.findById(id);
    if (!rutina) {
      throw new EntityNotFoundDomainException('La rutina no existe.');
    }
    if (rutina.entrenadorId !== trainer.id && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No puede modificar rutinas de otro entrenador.');
    }
    const ejerciciosPlanificados = await this.construirEjerciciosPlanificados(dto.ejercicios);
    rutina.actualizar(dto.nombre, dto.descripcion ?? '', ejerciciosPlanificados);
    const guardada = await this.rutinaRepo.save(rutina);
    return this.rutinaToSnakeCase(guardada);
  }

  async adaptarYAsignar(rutinaBaseId: number, dto: AdaptarRutinaDto, trainer: AuthUser) {
    const rutinaBase = await this.rutinaRepo.findById(rutinaBaseId);
    if (!rutinaBase) {
      throw new EntityNotFoundDomainException('La rutina base no existe (R9).');
    }
    if (rutinaBase.entrenadorId !== trainer.id && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException('No tiene permisos sobre esta rutina.');
    }

    const deportista = await this.deportistaRepo.findById(dto.deportista_id);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe (R9).');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo puede asignar rutinas a sus propios deportistas (R2).',
      );
    }
    if (!deportista.activo) {
      throw new BusinessRuleViolationException(
        'No se puede asignar una rutina a un deportista desvinculado.',
      );
    }

    const ejerciciosAdaptados = dto.ejercicios
      ? await this.construirEjerciciosPlanificados(dto.ejercicios)
      : undefined;

    const adaptacion = rutinaBase.adaptarParaDeportista(
      deportista.id!,
      ejerciciosAdaptados,
      dto.notas,
    );
    const guardada = await this.rutinaRepo.saveAdaptacion(adaptacion);
    return this.adaptacionToSnakeCase(guardada);
  }

  async actualizarAdaptacion(adaptacionId: number, dto: UpdateAdaptacionDto, trainer: AuthUser) {
    const adaptacion = await this.rutinaRepo.findAdaptacionById(adaptacionId);
    if (!adaptacion) {
      throw new EntityNotFoundDomainException('La adaptación individual no existe.');
    }
    if (adaptacion.entrenadorId !== trainer.id && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo el entrenador responsable puede modificar esta adaptación (R2, R10).',
      );
    }
    const ejercicios = await this.construirEjerciciosPlanificados(dto.ejercicios);
    adaptacion.actualizar(ejercicios, dto.notas);
    const guardada = await this.rutinaRepo.saveAdaptacion(adaptacion);
    return this.adaptacionToSnakeCase(guardada);
  }

  async listarPorDeportista(deportistaId: number, actor: AuthUser) {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (
      actor.rol !== 'ADMIN' &&
      !(actor.rol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actor.id)) &&
      !(actor.rol === 'DEPORTISTA' && deportista.usuarioId === actor.id)
    ) {
      throw new ForbiddenDomainException(
        'No tiene permisos para consultar las rutinas de este deportista (R2, R3).',
      );
    }

    const adaptaciones = await this.rutinaRepo.findAdaptacionesByDeportistaId(deportistaId);
    return adaptaciones.map((a) => this.adaptacionToSnakeCase(a));
  }

  private async construirEjerciciosPlanificados(
    items: EjercicioPlanificadoDto[],
  ): Promise<EjercicioPlanificado[]> {
    if (!items || items.length === 0) {
      throw new BusinessRuleViolationException(
        'La rutina debe contener al menos un ejercicio (R4).',
      );
    }
    const ids = [...new Set(items.map((i) => i.ejercicio_id))];
    const encontrados = await this.ejercicioRepo.findByIds(ids);
    const mapa = new Map(encontrados.map((e) => [e.id!, e]));

    return items.map((item) => {
      const ejercicio = mapa.get(item.ejercicio_id);
      if (!ejercicio) {
        throw new BusinessRuleViolationException(
          `El ejercicio con ID ${item.ejercicio_id} no existe en el catálogo (R5).`,
        );
      }
      return EjercicioPlanificado.crear({
        ejercicioId: ejercicio.id!,
        ejercicioNombre: ejercicio.nombre,
        series: item.series,
        repeticiones: item.repeticiones,
        cargaObjetivo: item.carga_objetivo,
        unidadCarga: item.unidad_carga ?? 'kg',
        orden: item.orden,
      });
    });
  }

  private rutinaToSnakeCase(r: Rutina) {
    return {
      id: r.id,
      nombre: r.nombre,
      descripcion: r.descripcion,
      entrenador_id: r.entrenadorId,
      es_base: r.esBase,
      ejercicios: r.ejercicios.map((e) => ({
        ejercicio_id: e.ejercicioId,
        ejercicio_nombre: e.ejercicioNombre,
        series: e.series.valor,
        repeticiones: e.repeticiones.valor,
        carga_objetivo: e.cargaObjetivo.valor,
        unidad_carga: e.cargaObjetivo.unidad,
        orden: e.orden,
      })),
    };
  }

  private adaptacionToSnakeCase(a: AdaptacionIndividual) {
    return {
      id: a.id,
      rutina_base_id: a.rutinaBaseId,
      rutina_nombre: a.rutinaNombre,
      deportista_id: a.deportistaId,
      entrenador_id: a.entrenadorId,
      notas: a.notas,
      ejercicios: a.ejercicios.map((e) => ({
        ejercicio_id: e.ejercicioId,
        ejercicio_nombre: e.ejercicioNombre,
        series: e.series.valor,
        repeticiones: e.repeticiones.valor,
        carga_objetivo: e.cargaObjetivo.valor,
        unidad_carga: e.cargaObjetivo.unidad,
        orden: e.orden,
      })),
    };
  }
}
