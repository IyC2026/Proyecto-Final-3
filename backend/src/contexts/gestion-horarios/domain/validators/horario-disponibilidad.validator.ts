import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';
import { obtenerLunesDeSemana } from '../horario.domain';

/**
 * Domain Validator: encapsula la regla de negocio que verifica que el día
 * del horario no haya pasado en la semana actual.
 * No consulta la DB, opera solo sobre datos ya cargados.
 */
export class HorarioDisponibilidadValidator {
  static validarDiaNoHaPasado(diaSemana: string, semanaInicio: string, ahora: Date): void {
    const lunesActual = obtenerLunesDeSemana(ahora);
    if (semanaInicio !== lunesActual) return;

    const ordenDias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
    const diaNorm = diaSemana
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const diaIdx = ordenDias.indexOf(diaNorm);
    const hoyIdx = (ahora.getDay() + 6) % 7;

    if (diaIdx !== -1 && diaIdx < hoyIdx) {
      throw new BusinessRuleViolationException(
        'No se puede pedir un turno de un día que ya pasó.',
      );
    }
  }
}
