import { AdaptacionIndividual, EjercicioPlanificado, Rutina } from '../../domain/rutina.domain';

export class RutinaMapper {
  static toDto(rutina: Rutina) {
    return {
      id: rutina.id,
      nombre: rutina.nombre,
      descripcion: rutina.descripcion,
      entrenador_id: rutina.entrenadorId,
      es_base: rutina.esBase,
      activo: rutina.activo,
      ejercicios: rutina.ejercicios.map(RutinaMapper.ejercicioToDto),
    };
  }

  static adaptacionToDto(adaptacion: AdaptacionIndividual) {
    return {
      id: adaptacion.id,
      rutina_base_id: adaptacion.rutinaBaseId,
      rutina_nombre: adaptacion.rutinaNombre,
      deportista_id: adaptacion.deportistaId,
      entrenador_id: adaptacion.entrenadorId,
      notas: adaptacion.notas,
      activa: adaptacion.activa,
      fecha_asignacion: adaptacion.fechaAsignacion,
      fecha_desasignacion: adaptacion.fechaDesasignacion,
      ejercicios: adaptacion.ejercicios.map(RutinaMapper.ejercicioToDto),
    };
  }

  private static ejercicioToDto(ejercicio: EjercicioPlanificado) {
    return {
      ejercicio_id: ejercicio.ejercicioId,
      ejercicio_nombre: ejercicio.ejercicioNombre,
      dia: ejercicio.dia,
      series: ejercicio.series.valor,
      repeticiones: ejercicio.repeticiones.valor,
      carga_objetivo: ejercicio.cargaObjetivo.valor,
      unidad_carga: ejercicio.cargaObjetivo.unidad,
      orden: ejercicio.orden,
      nota: ejercicio.nota,
    };
  }
}
