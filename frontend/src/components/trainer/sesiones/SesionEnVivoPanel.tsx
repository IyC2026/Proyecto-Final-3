import type {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EjercicioPlanificado,
  EntrenamientoRealizado,
  UnidadCarga,
} from '../../../types/domain';
import { RutinaTablaPorDias, type SessionRowState } from '../../RutinaTablaPorDias';
import { AutocompleteField } from '../AutocompleteField';

export interface FilaRegistro {
  completado: boolean;
  dia?: string;
  orden?: number;
  notaPlanificada?: string;
  ejercicioId: number;
  ejercicioNombre: string;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
  cargaObjetivoPlanificada: number | null;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  molestias: string;
}

interface Props {
  deportistas: Deportista[];
  ejercicios: Ejercicio[];
  deportistaId: number;
  onDeportistaChange: (id: number) => void;
  adaptacion?: AdaptacionIndividual;
  diaFiltro: string;
  onDiaChange: (dia: string) => void;
  sesionesEnProgreso: EntrenamientoRealizado[];
  sesionActiva: EntrenamientoRealizado | null;
  onContinuarSesion: (sesion: EntrenamientoRealizado) => void;
  filas: FilaRegistro[];
  onAgregarEjercicioExtra: () => void;
  onActualizarFilaRutina: (
    ejercicio: EjercicioPlanificado,
    patch: Partial<SessionRowState>,
  ) => void;
  onActualizarFilaExtra: (index: number, patch: Partial<FilaRegistro>) => void;
  onQuitarFilaExtra: (index: number) => void;
  observaciones: string;
  onObservacionesChange: (observaciones: string) => void;
  onGuardar: () => void;
}

export function SesionEnVivoPanel({
  deportistas,
  ejercicios,
  deportistaId,
  onDeportistaChange,
  adaptacion,
  diaFiltro,
  onDiaChange,
  sesionesEnProgreso,
  sesionActiva,
  onContinuarSesion,
  filas,
  onAgregarEjercicioExtra,
  onActualizarFilaRutina,
  onActualizarFilaExtra,
  onQuitarFilaExtra,
  observaciones,
  onObservacionesChange,
  onGuardar,
}: Props) {
  const deportistasActivos = deportistas.filter((deportista) => deportista.activo);
  const diasDeRutina = adaptacion
    ? [...new Set(adaptacion.ejercicios.map((ejercicio) => ejercicio.dia || 'Día 1'))]
    : [];

  return (
    <div className="card">
      <h3>Registro de Sesión de Entrenamiento en Vivo</h3>

      <div style={{ maxWidth: 400, marginBottom: 14 }}>
        <AutocompleteField
          id="session-athlete-search"
          label="Deportista activo"
          placeholder="Escribí el nombre o el objetivo"
          options={deportistasActivos.map((deportista) => ({
            id: deportista.id,
            label: deportista.nombre,
            detail: deportista.objetivo,
            searchText: deportista.nombre,
          }))}
          selectedId={deportistaId}
          onSelect={onDeportistaChange}
        />
      </div>

      {deportistaId ? (
        <>
          {!adaptacion ? (
            <div className="row-box" style={{ marginBottom: 16, color: '#64748b' }}>
              Este deportista no tiene rutina asignada actualmente. Podés registrar una sesión libre
              abajo.
            </div>
          ) : (
            <div
              style={{
                border: '2px solid #2563eb',
                borderRadius: 10,
                padding: 12,
                marginBottom: 16,
                background: '#f8fafc',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginBottom: 10,
                }}
              >
                <div>
                  <strong>Rutina asignada: {adaptacion.rutinaNombre}</strong>
                  {adaptacion.notas && (
                    <div style={{ fontSize: 13, color: '#475569' }}>
                      Notas generales: {adaptacion.notas}
                    </div>
                  )}
                </div>

                {diasDeRutina.length > 1 && (
                  <select
                    style={{ marginBottom: 0, width: 150 }}
                    value={diaFiltro}
                    onChange={(e) => onDiaChange(e.target.value)}
                  >
                    <option value="TODOS">Todos los días</option>
                    {diasDeRutina.map((dia) => (
                      <option key={dia} value={dia}>
                        Solo {dia}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <RutinaTablaPorDias
                ejercicios={adaptacion.ejercicios}
                getSessionRow={(ejercicio) => {
                  const fila = filas.find(
                    (item) =>
                      item.cargaObjetivoPlanificada === null &&
                      item.dia !== undefined &&
                      item.ejercicioId === ejercicio.ejercicioId &&
                      (item.dia || 'Día 1') === (ejercicio.dia || 'Día 1') &&
                      item.orden === ejercicio.orden,
                  );
                  if (!fila) return undefined;
                  return {
                    completado: fila.completado,
                    cargaUtilizada: fila.cargaUtilizada,
                    unidadCarga: fila.unidadCarga,
                    molestias: fila.molestias,
                  };
                }}
                onUpdateSessionRow={onActualizarFilaRutina}
              />
            </div>
          )}

          {sesionesEnProgreso.length > 0 && !sesionActiva && (
            <div
              className="alert ok"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>
                Hay {sesionesEnProgreso.length} sesión(es) pendiente(s) sin marcar como terminada
                para este deportista.
              </span>
              <button
                type="button"
                className="secondary"
                onClick={() => onContinuarSesion(sesionesEnProgreso[0])}
              >
                Continuar sesión #{sesionesEnProgreso[0].id}
              </button>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              gap: 8,
              marginBottom: 16,
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            {sesionActiva && (
              <span className="badge" style={{ padding: '6px 12px', fontSize: 13 }}>
                Continuando sesión #{sesionActiva.id}
              </span>
            )}
            <button type="button" className="secondary" onClick={onAgregarEjercicioExtra}>
              + Agregar ejercicio extra
            </button>
          </div>

          {filas.map((fila, index) =>
            fila.dia !== undefined ? null : (
              <div key={index} className="row-box">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <span className="badge">Ejercicio extra</span>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <AutocompleteField
                      id={`session-extra-exercise-${index}`}
                      label="Ejercicio"
                      placeholder="Escribí para buscar un ejercicio"
                      options={ejercicios.map((ejercicio) => ({
                        id: ejercicio.id,
                        label: ejercicio.nombre,
                        detail: ejercicio.grupoMuscular,
                      }))}
                      selectedId={fila.ejercicioId}
                      onSelect={(exerciseId) => {
                        const ejercicio = ejercicios.find((item) => item.id === exerciseId);
                        onActualizarFilaExtra(index, {
                          ejercicioId: exerciseId,
                          ejercicioNombre: ejercicio?.nombre ?? '',
                        });
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    className="danger"
                    title="Quitar ejercicio extra"
                    style={{ marginTop: 24 }}
                    onClick={() => onQuitarFilaExtra(index)}
                  >
                    X
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 90 }}>
                    <label>Series reales</label>
                    <input
                      type="number"
                      min={1}
                      value={fila.seriesRealizadas}
                      onChange={(e) =>
                        onActualizarFilaExtra(index, { seriesRealizadas: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 90 }}>
                    <label>Reps reales</label>
                    <input
                      type="number"
                      min={1}
                      value={fila.repeticionesRealizadas}
                      onChange={(e) =>
                        onActualizarFilaExtra(index, {
                          repeticionesRealizadas: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 110 }}>
                    <label>Carga real ({fila.unidadCarga})</label>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={fila.cargaUtilizada}
                      onChange={(e) =>
                        onActualizarFilaExtra(index, { cargaUtilizada: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div style={{ flex: 2, minWidth: 180 }}>
                    <label>Molestias / dolores reportados</label>
                    <input
                      value={fila.molestias}
                      onChange={(e) => onActualizarFilaExtra(index, { molestias: e.target.value })}
                      placeholder="Ej. leve molestia lumbar"
                    />
                  </div>
                </div>
              </div>
            ),
          )}

          <label>Observaciones generales de la sesión</label>
          <input
            value={observaciones}
            onChange={(e) => onObservacionesChange(e.target.value)}
            placeholder="Ej. Buena técnica y progresión de carga"
          />

          <button type="button" onClick={onGuardar}>
            ✔ Registrar sesión
          </button>
        </>
      ) : (
        <p style={{ color: '#64748b' }}>
          {deportistasActivos.length === 0
            ? 'No hay deportistas activos disponibles.'
            : 'Buscá y seleccioná un deportista para cargar la sesión.'}
        </p>
      )}
    </div>
  );
}
