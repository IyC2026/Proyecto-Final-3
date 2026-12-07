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
  Deportista,
  IDeportistaRepository,
} from '../../../gestion-deportistas/domain/deportista.domain';
import {
  IRutinaRepository,
  RUTINA_REPOSITORY,
} from '../../../planificacion-rutinas/domain/rutina.domain';
import {
  ENTRENAMIENTO_REPOSITORY,
  EntrenamientoRealizado,
  IEntrenamientoRepository,
  PuntoEvolucion,
  RegistroEjercicio,
} from '../../domain/entrenamiento.domain';
import {
  ActualizarEntrenamientoDto,
  IniciarEntrenamientoDto,
  RegistrarEntrenamientoDto,
  RegistroEjercicioDto,
} from '../dto/entrenamiento.dto';

@Injectable()
export class EntrenamientoService {
  constructor(
    @Inject(ENTRENAMIENTO_REPOSITORY)
    private readonly entrenamientoRepo: IEntrenamientoRepository,
    @Inject(DEPORTISTA_REPOSITORY)
    private readonly deportistaRepo: IDeportistaRepository,
    @Inject(EJERCICIO_REPOSITORY)
    private readonly ejercicioRepo: IEjercicioRepository,
    @Inject(RUTINA_REPOSITORY)
    private readonly rutinaRepo: IRutinaRepository,
  ) {}

  /**
   * Comando: Registrar comienzo del entrenamiento (estado EN_PROGRESO).
   * No ingresa al historial hasta finalizarse como REALIZADO (R14).
   */
  async iniciar(dto: IniciarEntrenamientoDto, trainer: AuthUser) {
    const deportista = await this.obtenerYValidarDeportistaActivo(dto.deportista_id, trainer);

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
      entrenadorId: trainer.id,
      rutinaId: dto.rutina_id ?? null,
      rutinaNombre,
      fecha: dto.fecha ?? new Date().toISOString(),
      observaciones: dto.observaciones,
    });
    const guardada = await this.entrenamientoRepo.save(sesion);
    return this.toSnakeCase(guardada);
  }

  /**
   * Comando: Finalizar sesión en progreso -> pasa a REALIZADO e ingresa al historial (R12, R14).
   */
  async finalizar(id: number, dto: ActualizarEntrenamientoDto, trainer: AuthUser) {
    const sesion = await this.entrenamientoRepo.findById(id);
    if (!sesion) {
      throw new EntityNotFoundDomainException('El entrenamiento no existe.');
    }
    if (sesion.entrenadorId !== trainer.id && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo el entrenador responsable puede finalizar esta sesión (R18).',
      );
    }
    const registros = await this.construirRegistros(dto.registros);
    sesion.finalizar(dto.observaciones ?? sesion.observaciones, registros);
    const guardada = await this.entrenamientoRepo.save(sesion);
    return this.toSnakeCase(guardada);
  }

  /**
   * Comando: Registrar entrenamiento realizado en un solo paso (estado REALIZADO).
   */
  async registrar(dto: RegistrarEntrenamientoDto, trainer: AuthUser) {
    const deportista = await this.obtenerYValidarDeportistaActivo(dto.deportista_id, trainer);

    let rutinaNombre: string | null = null;
    if (dto.rutina_id) {
      const rutina = await this.rutinaRepo.findById(dto.rutina_id);
      rutinaNombre = rutina ? rutina.nombre : null;
    }

    const registros = await this.construirRegistros(dto.registros);
    const entrenamiento = EntrenamientoRealizado.registrar({
      deportistaId: deportista.id!,
      entrenadorId: trainer.id,
      rutinaId: dto.rutina_id ?? null,
      rutinaNombre,
      fecha: dto.fecha,
      estado: dto.estado ?? 'REALIZADO',
      observaciones: dto.observaciones,
      registros,
    });
    const guardado = await this.entrenamientoRepo.save(entrenamiento);
    return this.toSnakeCase(guardado);
  }

  async actualizar(id: number, dto: ActualizarEntrenamientoDto, trainer: AuthUser) {
    const entrenamiento = await this.entrenamientoRepo.findById(id);
    if (!entrenamiento) {
      throw new EntityNotFoundDomainException('El entrenamiento no existe.');
    }
    if (entrenamiento.entrenadorId !== trainer.id && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'No tiene permisos para modificar este registro de entrenamiento (R18).',
      );
    }
    const registros = await this.construirRegistros(dto.registros);
    entrenamiento.actualizarRegistros(dto.observaciones ?? '', registros);
    const guardado = await this.entrenamientoRepo.save(entrenamiento);
    return this.toSnakeCase(guardado);
  }

  async listarEnProgreso(deportistaId: number, trainer: AuthUser) {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'No tiene permisos sobre este deportista (R2, R18).',
      );
    }
    const sesiones = await this.entrenamientoRepo.findEnProgresoByDeportistaId(deportistaId);
    return sesiones.map((s) => this.toSnakeCase(s));
  }

  async consultarHistorial(deportistaId: number, actor: AuthUser) {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    this.validarAccesoLectura(deportista, actor);

    const historial = await this.entrenamientoRepo.findHistorialByDeportistaId(deportistaId);
    return historial.map((e) => this.toSnakeCase(e));
  }

  async consultarEvolucion(deportistaId: number, actor: AuthUser, ejercicioId?: number) {
    if (ejercicioId !== undefined && (!Number.isInteger(ejercicioId) || ejercicioId <= 0)) {
      throw new BusinessRuleViolationException('El parámetro ejercicio_id debe ser un entero positivo.');
    }
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    this.validarAccesoLectura(deportista, actor);

    const historial = await this.entrenamientoRepo.findHistorialByDeportistaId(deportistaId);
    const adaptacionesActivas = await this.rutinaRepo.findAdaptacionesByDeportistaId(
      deportistaId,
      false,
    );
    const rutinaVigente = adaptacionesActivas[0] ?? null;

    if (!rutinaVigente) {
      return {
        deportista_id: deportistaId,
        total_sesiones: 0,
        rutina_vigente: null,
        volumen_por_categoria: [],
        series_temporales: [],
      };
    }

    const todosEjercicios = await this.ejercicioRepo.findAll(true);
    const categoriaPorEjercicioId = new Map(
      todosEjercicios.map((e) => [e.id!, e.grupoMuscular]),
    );

    const categoriasDelPlan: string[] = [];
    const volumenPorCategoria = new Map<
      string,
      {
        categoria: string;
        volumen_total: number;
        carga_maxima: number;
        series_totales: number;
        repeticiones_totales: number;
      }
    >();

    for (const ejPlan of rutinaVigente.ejercicios) {
      const cat = categoriaPorEjercicioId.get(ejPlan.ejercicioId) ?? 'Sin categoría';
      if (!volumenPorCategoria.has(cat)) {
        categoriasDelPlan.push(cat);
        volumenPorCategoria.set(cat, {
          categoria: cat,
          volumen_total: 0,
          carga_maxima: 0,
          series_totales: 0,
          repeticiones_totales: 0,
        });
      }
    }

    const sesionesDeRutina = historial.filter(
      (s) => s.rutinaId === rutinaVigente.rutinaBaseId,
    );
    const ordenados = [...sesionesDeRutina].sort(
      (a, b) => a.fecha.valor.getTime() - b.fecha.valor.getTime(),
    );

    const puntos: Array<PuntoEvolucion & { categoria: string }> = [];
    for (const sesion of ordenados) {
      for (const reg of sesion.registros) {
        if (!reg.completado) continue;
        const cat = categoriaPorEjercicioId.get(reg.ejercicioId) ?? 'Sin categoría';
        if (!volumenPorCategoria.has(cat)) continue;

        const volumen =
          Math.round(
            reg.seriesRealizadas.valor *
              reg.repeticionesRealizadas.valor *
              reg.cargaUtilizada.valor *
              100,
          ) / 100;

        const acumulado = volumenPorCategoria.get(cat)!;
        acumulado.volumen_total = Math.round((acumulado.volumen_total + volumen) * 100) / 100;
        acumulado.carga_maxima = Math.max(acumulado.carga_maxima, reg.cargaUtilizada.valor);
        acumulado.series_totales += reg.seriesRealizadas.valor;
        acumulado.repeticiones_totales +=
          reg.seriesRealizadas.valor * reg.repeticionesRealizadas.valor;

        if (ejercicioId && reg.ejercicioId !== ejercicioId) continue;
        puntos.push({
          fecha: sesion.fecha.toISOString(),
          ejercicioId: reg.ejercicioId,
          ejercicioNombre: reg.ejercicioNombre,
          categoria: cat,
          cargaMaxima: reg.cargaUtilizada.valor,
          unidadCarga: reg.cargaUtilizada.unidad,
          volumenTotal: volumen,
          seriesRealizadas: reg.seriesRealizadas.valor,
          repeticionesRealizadas: reg.repeticionesRealizadas.valor,
        });
      }
    }

    return {
      deportista_id: deportistaId,
      total_sesiones: sesionesDeRutina.length,
      rutina_vigente: {
        id: rutinaVigente.id,
        rutina_base_id: rutinaVigente.rutinaBaseId,
        nombre: rutinaVigente.rutinaNombre,
        categorias: categoriasDelPlan,
      },
      volumen_por_categoria: [...volumenPorCategoria.values()],
      series_temporales: puntos.map((p) => ({
        fecha: p.fecha,
        ejercicio_id: p.ejercicioId,
        ejercicio_nombre: p.ejercicioNombre,
        categoria: p.categoria,
        carga_maxima: p.cargaMaxima,
        unidad_carga: p.unidadCarga,
        volumen_total: p.volumenTotal,
        series_realizadas: p.seriesRealizadas,
        repeticiones_realizadas: p.repeticionesRealizadas,
      })),
    };
  }

  private async obtenerYValidarDeportistaActivo(
    deportistaId: number,
    trainer: AuthUser,
  ): Promise<Deportista> {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe (R11).');
    }
    if (!deportista.perteneceAEntrenador(trainer.id) && trainer.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'Solo el entrenador responsable puede iniciar o registrar sesiones de este deportista (R2, R18).',
      );
    }
    if (!deportista.activo) {
      throw new BusinessRuleViolationException(
        'No se puede registrar una nueva sesión para un deportista desvinculado.',
      );
    }
    return deportista;
  }

  private validarAccesoLectura(deportista: Deportista, actor: AuthUser): void {
    if (actor.rol === 'ADMIN') return;
    if (actor.rol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actor.id)) return;
    if (actor.rol === 'DEPORTISTA' && deportista.usuarioId === actor.id) return;
    throw new ForbiddenDomainException(
      'No tiene permisos para consultar el historial de este deportista (R2, R3).',
    );
  }

  private async construirRegistros(items: RegistroEjercicioDto[]): Promise<RegistroEjercicio[]> {
    if (!items || items.length === 0) {
      throw new BusinessRuleViolationException(
        'Un entrenamiento realizado debe contener al menos un registro de ejercicio (R12).',
      );
    }
    const ids = [...new Set(items.map((i) => i.ejercicio_id))];
    const encontrados = await this.ejercicioRepo.findByIds(ids);
    const mapa = new Map(encontrados.map((e) => [e.id!, e]));

    return items.map((item) => {
      const ejercicio = mapa.get(item.ejercicio_id);
      if (!ejercicio || !ejercicio.activo) {
        throw new BusinessRuleViolationException(
          `El ejercicio con ID ${item.ejercicio_id} no existe o fue eliminado del catálogo (R12).`,
        );
      }
      return RegistroEjercicio.crear({
        ejercicioId: ejercicio.id!,
        ejercicioNombre: ejercicio.nombre,
        dia: item.dia,
        orden: item.orden,
        seriesRealizadas: item.series_realizadas,
        repeticionesRealizadas: item.repeticiones_realizadas,
        cargaUtilizada: item.carga_utilizada,
        unidadCarga: item.unidad_carga ?? 'kg',
        cargaObjetivoPlanificada: item.carga_objetivo_planificada ?? null,
        completado: item.completado ?? true,
        esExtra: item.es_extra ?? false,
        molestias: item.molestias,
      });
    });
  }

  private toSnakeCase(e: EntrenamientoRealizado) {
    const total = e.registros.length;
    const completados = e.registros.filter((r) => r.completado).length;
    const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0;
    const ordenados = [...e.registros].sort((a, b) => {
      if (a.esExtra !== b.esExtra) return a.esExtra ? 1 : -1;
      const cmpDia = (a.dia || 'Día 1').localeCompare(b.dia || 'Día 1', 'es', { numeric: true });
      return cmpDia !== 0 ? cmpDia : a.orden - b.orden;
    });

    return {
      id: e.id,
      deportista_id: e.deportistaId,
      entrenador_id: e.entrenadorId,
      rutina_id: e.rutinaId,
      rutina_nombre: e.rutinaNombre,
      fecha: e.fecha.toISOString(),
      estado: e.estado,
      observaciones: e.observaciones,
      completitud: {
        completados,
        total,
        porcentaje,
      },
      registros: ordenados.map((r) => ({
        ejercicio_id: r.ejercicioId,
        ejercicio_nombre: r.ejercicioNombre,
        dia: r.dia,
        orden: r.orden,
        series_realizadas: r.seriesRealizadas.valor,
        repeticiones_realizadas: r.repeticionesRealizadas.valor,
        carga_utilizada: r.cargaUtilizada.valor,
        unidad_carga: r.cargaUtilizada.unidad,
        carga_objetivo_planificada: r.cargaObjetivoPlanificada,
        completado: r.completado,
        es_extra: r.esExtra,
        molestias: r.molestias,
      })),
    };
  }
}
