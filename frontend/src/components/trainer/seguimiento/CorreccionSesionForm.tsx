import type {
  Ejercicio,
  EjercicioPlanificado,
  RegistroEjercicioInput,
} from '../../../types/domain';
import { AutocompleteField } from '../AutocompleteField';

export interface RegistroEditable extends RegistroEjercicioInput {
  localId: number;
  ejercicioNombre?: string;
  esNuevo?: boolean;
}

interface Props {
  observaciones: string;
  registros: RegistroEditable[];
  ejercicios: Ejercicio[];
  ejerciciosRutina?: EjercicioPlanificado[];
  onObservacionesChange: (observaciones: string) => void;
  onRegistroChange: (index: number, patch: Partial<RegistroEditable>) => void;
  onAgregarEjercicioCatalogo: () => void;
  onAgregarEjercicioRutina: (ejercicio: EjercicioPlanificado) => void;
  onEliminarRegistro: (index: number) => void;
  onGuardar: () => void;
  onCancelar: () => void;
}

export function CorreccionSesionForm({
  observaciones,
  registros,
  ejercicios,
  ejerciciosRutina = [],
  onObservacionesChange,
  onRegistroChange,
  onAgregarEjercicioCatalogo,
  onAgregarEjercicioRutina,
  onEliminarRegistro,
  onGuardar,
  onCancelar,
}: Props) {
  const ejerciciosActivos = ejercicios.filter((ejercicio) => ejercicio.activo);
  const faltantesDeRutina = ejerciciosRutina.filter(
    (planificado) =>
      !registros.some(
        (reg) =>
          reg.ejercicioId === planificado.ejercicioId &&
          !reg.esExtra &&
          (reg.dia || 'Día 1') === (planificado.dia || 'Día 1') &&
          (reg.orden ?? 1) === planificado.orden,
      ),
  );

  function obtenerNombreEjercicio(registro: RegistroEditable): string {
    if (registro.ejercicioNombre?.trim()) return registro.ejercicioNombre;
    const encontrado = ejercicios.find((item) => item.id === registro.ejercicioId);
    return encontrado?.nombre ?? `Ejercicio #${registro.ejercicioId}`;
  }

  return (
    <div style={{ marginTop: 10 }}>
      <label>Observaciones</label>
      <input value={observaciones} onChange={(e) => onObservacionesChange(e.target.value)} />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          marginBottom: 8,
        }}
      >
        <strong style={{ fontSize: 13 }}>Ejercicios registrados ({registros.length})</strong>
        <button type="button" className="secondary" onClick={onAgregarEjercicioCatalogo}>
          + Agregar ejercicio
        </button>
      </div>

      {faltantesDeRutina.length > 0 && (
        <div
          className="row-box"
          style={{
            marginBottom: 10,
            background: '#eff6ff',
            borderColor: '#bfdbfe',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: '#1e3a8a', marginBottom: 6 }}>
            Ejercicios de la rutina no registrados en esta sesión (clic para agregar):
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {faltantesDeRutina.map((planificado) => (
              <button
                key={`${planificado.dia}-${planificado.orden}-${planificado.ejercicioId}`}
                type="button"
                className="secondary"
                style={{ fontSize: 12, padding: '5px 10px', background: '#fff' }}
                onClick={() => onAgregarEjercicioRutina(planificado)}
              >
                + {planificado.ejercicioNombre} ({planificado.dia || 'Día 1'})
              </button>
            ))}
          </div>
        </div>
      )}

      {registros.length === 0 ? (
        <div className="row-box" style={{ color: '#64748b', fontSize: 13 }}>
          No quedaron ejercicios en esta sesión. Agregá al menos un ejercicio antes de guardar.
        </div>
      ) : (
        registros.map((registro, index) => (
          <div key={registro.localId} className="row-box">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 8,
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flex: 1,
                  minWidth: 0,
                  flexWrap: 'wrap',
                }}
              >
                <span className="badge">
                  {registro.esExtra
                    ? 'Extra'
                    : `${registro.dia || 'Día 1'}${registro.orden ? ` · #${registro.orden}` : ''}`}
                </span>

                {registro.esNuevo ? (
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <AutocompleteField
                      id={`edit-history-exercise-${registro.localId}`}
                      label="Ejercicio"
                      placeholder="Escribí para buscar un ejercicio"
                      options={ejerciciosActivos.map((ejercicio) => ({
                        id: ejercicio.id,
                        label: ejercicio.nombre,
                        detail: ejercicio.grupoMuscular,
                      }))}
                      selectedId={registro.ejercicioId}
                      onSelect={(exerciseId) => {
                        const ejercicio = ejerciciosActivos.find((item) => item.id === exerciseId);
                        const coincidenciaRutina = faltantesDeRutina.find(
                          (item) => item.ejercicioId === exerciseId,
                        );
                        if (coincidenciaRutina) {
                          onRegistroChange(index, {
                            ejercicioId: exerciseId,
                            ejercicioNombre: coincidenciaRutina.ejercicioNombre,
                            dia: coincidenciaRutina.dia || 'Día 1',
                            orden: coincidenciaRutina.orden,
                            seriesRealizadas: coincidenciaRutina.series,
                            repeticionesRealizadas: coincidenciaRutina.repeticiones,
                            cargaObjetivoPlanificada: coincidenciaRutina.cargaObjetivo,
                            unidadCarga: coincidenciaRutina.unidadCarga,
                            esExtra: false,
                          });
                        } else {
                          onRegistroChange(index, {
                            ejercicioId: exerciseId,
                            ejercicioNombre: ejercicio?.nombre ?? '',
                            dia: 'Extra',
                            orden: 999,
                            esExtra: true,
                          });
                        }
                      }}
                    />
                  </div>
                ) : (
                  <strong style={{ fontSize: 14 }}>{obtenerNombreEjercicio(registro)}</strong>
                )}
              </div>

              <button
                type="button"
                className="danger"
                title="Eliminar ejercicio de la sesión"
                onClick={() => onEliminarRegistro(index)}
              >
                Eliminar
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto', margin: 0 }}
                  checked={registro.completado ?? true}
                  onChange={(e) => onRegistroChange(index, { completado: e.target.checked })}
                />
                Realizado
              </label>
              <div style={{ flex: 1, minWidth: 90 }}>
                <label>Series</label>
                <input
                  type="number"
                  min={1}
                  value={registro.seriesRealizadas}
                  onChange={(e) =>
                    onRegistroChange(index, { seriesRealizadas: Number(e.target.value) })
                  }
                />
              </div>
              <div style={{ flex: 1, minWidth: 90 }}>
                <label>Reps</label>
                <input
                  type="number"
                  min={1}
                  value={registro.repeticionesRealizadas}
                  onChange={(e) =>
                    onRegistroChange(index, { repeticionesRealizadas: Number(e.target.value) })
                  }
                />
              </div>
              <div style={{ flex: 1, minWidth: 100 }}>
                <label>Carga ({registro.unidadCarga})</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={registro.cargaUtilizada}
                  onChange={(e) =>
                    onRegistroChange(index, { cargaUtilizada: Number(e.target.value) })
                  }
                />
              </div>
              <div style={{ flex: 2, minWidth: 150 }}>
                <label>Molestias</label>
                <input
                  value={registro.molestias || ''}
                  onChange={(e) => onRegistroChange(index, { molestias: e.target.value })}
                />
              </div>
            </div>
          </div>
        ))
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={onGuardar}>
          Guardar corrección
        </button>
        <button type="button" className="secondary" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
