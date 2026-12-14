import { Injectable } from '@nestjs/common';
import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { Ejercicio } from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import { RegistroEjercicio } from '../../domain/entrenamiento.domain';
import { RegistroEjercicioDto } from '../dto/entrenamiento.dto';

@Injectable()
export class RegistrosEjercicioFactory {
  crear(
    items: RegistroEjercicioDto[],
    ejerciciosPorId: ReadonlyMap<number, Ejercicio>,
  ): RegistroEjercicio[] {
    if (!items || items.length === 0) {
      throw new BusinessRuleViolationException(
        'Un entrenamiento realizado debe contener al menos un registro de ejercicio (R12).',
      );
    }

    return items.map((item) => {
      const ejercicio = ejerciciosPorId.get(item.ejercicio_id);
      if (!ejercicio) {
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
}
