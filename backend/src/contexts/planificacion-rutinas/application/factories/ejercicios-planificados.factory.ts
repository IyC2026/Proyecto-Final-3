import { Injectable } from '@nestjs/common';
import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { Ejercicio } from '../../../catalogo-ejercicios/domain/ejercicio.domain';
import { EjercicioPlanificado } from '../../domain/rutina.domain';
import { EjercicioPlanificadoDto } from '../dto/rutina.dto';

@Injectable()
export class EjerciciosPlanificadosFactory {
  crear(
    items: EjercicioPlanificadoDto[],
    ejerciciosPorId: ReadonlyMap<number, Ejercicio>,
  ): EjercicioPlanificado[] {
    if (!items || items.length === 0) {
      throw new BusinessRuleViolationException(
        'La rutina debe contener al menos un ejercicio (R4).',
      );
    }

    return items.map((item) => {
      const ejercicio = ejerciciosPorId.get(item.ejercicio_id);
      if (!ejercicio) {
        throw new BusinessRuleViolationException(
          `El ejercicio con ID ${item.ejercicio_id} no existe o fue eliminado del catálogo (R5).`,
        );
      }

      return EjercicioPlanificado.crear({
        ejercicioId: ejercicio.id!,
        ejercicioNombre: ejercicio.nombre,
        dia: item.dia,
        series: item.series,
        repeticiones: item.repeticiones,
        cargaObjetivo: item.carga_objetivo ?? 0,
        unidadCarga: item.unidad_carga ?? 'kg',
        orden: item.orden,
        nota: item.nota,
      });
    });
  }
}
