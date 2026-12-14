import { Inject, Injectable } from '@nestjs/common';
import {
  BusinessRuleViolationException,
  EntityNotFoundDomainException,
  ForbiddenDomainException,
} from '../../../../shared/domain/exceptions/domain.exception';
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
  IEntrenamientoRepository,
  PuntoEvolucion,
} from '../../domain/entrenamiento.domain';
import { ActorContext } from '../../../../shared/application/actor-context';
import { EntrenamientoMapper } from '../mappers/entrenamiento.mapper';

@Injectable()
export class EntrenamientoQueryService {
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

  async listarEnProgreso(deportistaId: number, actor: ActorContext) {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    if (!deportista.perteneceAEntrenador(actor.id) && actor.rol !== 'ADMIN') {
      throw new ForbiddenDomainException(
        'No tiene permisos sobre este deportista (R2, R18).',
      );
    }

    const sesiones = await this.entrenamientoRepo.findEnProgresoByDeportistaId(deportistaId);
    return sesiones.map(EntrenamientoMapper.toDto);
  }

  async consultarHistorial(deportistaId: number, actor: ActorContext) {
    const deportista = await this.obtenerDeportista(deportistaId);
    this.validarAccesoLectura(deportista, actor);

    const historial = await this.entrenamientoRepo.findHistorialByDeportistaId(deportistaId);
    return historial.map(EntrenamientoMapper.toDto);
  }

  async consultarEvolucion(
    deportistaId: number,
    actor: ActorContext,
    ejercicioId?: number,
  ) {
    if (ejercicioId !== undefined && (!Number.isInteger(ejercicioId) || ejercicioId <= 0)) {
      throw new BusinessRuleViolationException(
        'El parámetro ejercicio_id debe ser un entero positivo.',
      );
    }

    const deportista = await this.obtenerDeportista(deportistaId);
    this.validarAccesoLectura(deportista, actor);

    const historial = await this.entrenamientoRepo.findHistorialByDeportistaId(deportistaId);
    const adaptacionesActivas = await this.rutinaRepo.findAdaptacionesByDeportistaId(
      deportistaId,
      false,
    );
    const rutinaVigente = adaptacionesActivas[0] ?? null;

    if (!rutinaVigente) {
      return EntrenamientoMapper.evolucionToDto({
        deportistaId,
        totalSesiones: 0,
        rutinaVigente: null,
        volumenPorCategoria: [],
        puntos: [],
      });
    }

    const todosEjercicios = await this.ejercicioRepo.findAll(true);
    const categoriaPorEjercicioId = new Map(
      todosEjercicios.map((ejercicio) => [ejercicio.id!, ejercicio.grupoMuscular]),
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

    for (const ejercicioPlanificado of rutinaVigente.ejercicios) {
      const categoria =
        categoriaPorEjercicioId.get(ejercicioPlanificado.ejercicioId) ?? 'Sin categoría';
      if (!volumenPorCategoria.has(categoria)) {
        categoriasDelPlan.push(categoria);
        volumenPorCategoria.set(categoria, {
          categoria,
          volumen_total: 0,
          carga_maxima: 0,
          series_totales: 0,
          repeticiones_totales: 0,
        });
      }
    }

    const sesionesDeRutina = historial.filter(
      (sesion) => sesion.rutinaId === rutinaVigente.rutinaBaseId,
    );
    const sesionesOrdenadas = [...sesionesDeRutina].sort(
      (a, b) => a.fecha.valor.getTime() - b.fecha.valor.getTime(),
    );
    const puntos: Array<PuntoEvolucion & { categoria: string }> = [];

    for (const sesion of sesionesOrdenadas) {
      for (const registro of sesion.registros) {
        if (!registro.completado) continue;
        const categoria = categoriaPorEjercicioId.get(registro.ejercicioId) ?? 'Sin categoría';
        if (!volumenPorCategoria.has(categoria)) continue;

        const volumen =
          Math.round(
            registro.seriesRealizadas.valor *
              registro.repeticionesRealizadas.valor *
              registro.cargaUtilizada.valor *
              100,
          ) / 100;
        const acumulado = volumenPorCategoria.get(categoria)!;
        acumulado.volumen_total = Math.round((acumulado.volumen_total + volumen) * 100) / 100;
        acumulado.carga_maxima = Math.max(
          acumulado.carga_maxima,
          registro.cargaUtilizada.valor,
        );
        acumulado.series_totales += registro.seriesRealizadas.valor;
        acumulado.repeticiones_totales +=
          registro.seriesRealizadas.valor * registro.repeticionesRealizadas.valor;

        if (ejercicioId && registro.ejercicioId !== ejercicioId) continue;
        puntos.push({
          fecha: sesion.fecha.toISOString(),
          ejercicioId: registro.ejercicioId,
          ejercicioNombre: registro.ejercicioNombre,
          categoria,
          cargaMaxima: registro.cargaUtilizada.valor,
          unidadCarga: registro.cargaUtilizada.unidad,
          volumenTotal: volumen,
          seriesRealizadas: registro.seriesRealizadas.valor,
          repeticionesRealizadas: registro.repeticionesRealizadas.valor,
        });
      }
    }

    return EntrenamientoMapper.evolucionToDto({
      deportistaId,
      totalSesiones: sesionesDeRutina.length,
      rutinaVigente: {
        id: rutinaVigente.id,
        rutinaBaseId: rutinaVigente.rutinaBaseId,
        nombre: rutinaVigente.rutinaNombre,
        categorias: categoriasDelPlan,
      },
      volumenPorCategoria: [...volumenPorCategoria.values()],
      puntos,
    });
  }

  private async obtenerDeportista(deportistaId: number): Promise<Deportista> {
    const deportista = await this.deportistaRepo.findById(deportistaId);
    if (!deportista) {
      throw new EntityNotFoundDomainException('El deportista no existe.');
    }
    return deportista;
  }

  private validarAccesoLectura(deportista: Deportista, actor: ActorContext): void {
    if (actor.rol === 'ADMIN') return;
    if (actor.rol === 'PERSONAL_TRAINER' && deportista.perteneceAEntrenador(actor.id)) return;
    if (actor.rol === 'DEPORTISTA' && deportista.usuarioId === actor.id) return;
    throw new ForbiddenDomainException(
      'No tiene permisos para consultar el historial de este deportista (R2, R3).',
    );
  }
}
