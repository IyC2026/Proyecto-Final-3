import {
  EntrenamientoRealizado,
  PuntoEvolucion,
  RegistroEjercicio,
} from '../../domain/entrenamiento.domain';

export class EntrenamientoMapper {
  static toDto(entrenamiento: EntrenamientoRealizado) {
    const total = entrenamiento.registros.length;
    const completados = entrenamiento.registros.filter((registro) => registro.completado).length;
    const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0;
    const registros = [...entrenamiento.registros].sort(EntrenamientoMapper.compararRegistros);

    return {
      id: entrenamiento.id,
      deportista_id: entrenamiento.deportistaId,
      entrenador_id: entrenamiento.entrenadorId,
      rutina_id: entrenamiento.rutinaId,
      rutina_nombre: entrenamiento.rutinaNombre,
      fecha: entrenamiento.fecha.toISOString(),
      estado: entrenamiento.estado,
      observaciones: entrenamiento.observaciones,
      completitud: {
        completados,
        total,
        porcentaje,
      },
      registros: registros.map(EntrenamientoMapper.registroToDto),
    };
  }

  static evolucionToDto(params: {
    deportistaId: number;
    totalSesiones: number;
    rutinaVigente: {
      id: number | null;
      rutinaBaseId: number;
      nombre: string;
      categorias: string[];
    } | null;
    volumenPorCategoria: Array<{
      categoria: string;
      volumen_total: number;
      carga_maxima: number;
      series_totales: number;
      repeticiones_totales: number;
    }>;
    puntos: Array<PuntoEvolucion & { categoria: string }>;
  }) {
    return {
      deportista_id: params.deportistaId,
      total_sesiones: params.totalSesiones,
      rutina_vigente: params.rutinaVigente
        ? {
            id: params.rutinaVigente.id,
            rutina_base_id: params.rutinaVigente.rutinaBaseId,
            nombre: params.rutinaVigente.nombre,
            categorias: params.rutinaVigente.categorias,
          }
        : null,
      volumen_por_categoria: params.volumenPorCategoria,
      series_temporales: params.puntos.map((punto) => ({
        fecha: punto.fecha,
        ejercicio_id: punto.ejercicioId,
        ejercicio_nombre: punto.ejercicioNombre,
        categoria: punto.categoria,
        carga_maxima: punto.cargaMaxima,
        unidad_carga: punto.unidadCarga,
        volumen_total: punto.volumenTotal,
        series_realizadas: punto.seriesRealizadas,
        repeticiones_realizadas: punto.repeticionesRealizadas,
      })),
    };
  }

  private static compararRegistros(a: RegistroEjercicio, b: RegistroEjercicio): number {
    if (a.esExtra !== b.esExtra) return a.esExtra ? 1 : -1;
    const cmpDia = (a.dia || 'Día 1').localeCompare(b.dia || 'Día 1', 'es', {
      numeric: true,
    });
    return cmpDia !== 0 ? cmpDia : a.orden - b.orden;
  }

  private static registroToDto(registro: RegistroEjercicio) {
    return {
      ejercicio_id: registro.ejercicioId,
      ejercicio_nombre: registro.ejercicioNombre,
      dia: registro.dia,
      orden: registro.orden,
      series_realizadas: registro.seriesRealizadas.valor,
      repeticiones_realizadas: registro.repeticionesRealizadas.valor,
      carga_utilizada: registro.cargaUtilizada.valor,
      unidad_carga: registro.cargaUtilizada.unidad,
      carga_objetivo_planificada: registro.cargaObjetivoPlanificada,
      completado: registro.completado,
      es_extra: registro.esExtra,
      molestias: registro.molestias,
    };
  }
}
