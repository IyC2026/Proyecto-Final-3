import { useEffect, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  PuntoEvolucion,
  RegistroEjercicioInput,
} from '../../types/domain';
import { EvolutionPanel } from '../EvolutionPanel';

interface Props {
  alumnos: Deportista[];
  ejercicios: Ejercicio[];
  notify: (msg: string, isError?: boolean) => void;
}

export function SeguimientoTab({ alumnos, ejercicios, notify }: Props) {
  const [selectedAlumnoId, setSelectedAlumnoId] = useState<number>(alumnos[0]?.id ?? 0);
  const [selectedEjId, setSelectedEjId] = useState<number | ''>('');
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);
  const [evolucion, setEvolucion] = useState<PuntoEvolucion[]>([]);

  // Edición de un registro de entrenamiento pasado (CU7)
  const [editingSesionId, setEditingSesionId] = useState<number | null>(null);
  const [editObs, setEditObs] = useState('');
  const [editRegistros, setEditRegistros] = useState<RegistroEjercicioInput[]>([]);

  useEffect(() => {
    if (!selectedAlumnoId && alumnos.length > 0) {
      setSelectedAlumnoId(alumnos[0].id);
    }
  }, [alumnos, selectedAlumnoId]);

  useEffect(() => {
    if (!selectedAlumnoId) return;
    cargarTodo(selectedAlumnoId, selectedEjId);
  }, [selectedAlumnoId, selectedEjId]);

  async function cargarTodo(depId: number, ejId: number | '') {
    try {
      const [adaps, hist, evo] = await Promise.all([
        rutinaService.listarPorDeportista(depId),
        entrenamientoService.historial(depId),
        entrenamientoService.evolucion(depId, ejId === '' ? undefined : ejId),
      ]);
      setAdaptaciones(adaps);
      setHistorial(hist);
      setEvolucion(evo);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cargar seguimiento.', true);
    }
  }

  function iniciarEdicion(h: EntrenamientoRealizado) {
    setEditingSesionId(h.id);
    setEditObs(h.observaciones);
    setEditRegistros(
      h.registros.map((r) => ({
        ejercicioId: r.ejercicioId,
        seriesRealizadas: r.seriesRealizadas,
        repeticionesRealizadas: r.repeticionesRealizadas,
        cargaUtilizada: r.cargaUtilizada,
        unidadCarga: r.unidadCarga,
        cargaObjetivoPlanificada: r.cargaObjetivoPlanificada,
        molestias: r.molestias,
      })),
    );
  }

  async function guardarEdicion(id: number) {
    try {
      await entrenamientoService.actualizar(id, {
        observaciones: editObs,
        registros: editRegistros,
      });
      setEditingSesionId(null);
      await cargarTodo(selectedAlumnoId, selectedEjId);
      notify('Registro de entrenamiento actualizado y evolución recalculada.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al actualizar registro.', true);
    }
  }

  return (
    <div>
      <div className="card">
        <h3>Seguimiento, Historial y Evolución</h3>
        <div style={{ maxWidth: 380 }}>
          <label>Seleccionar Deportista (incluye desvinculados para consulta histórica — R16)</label>
          <select
            value={selectedAlumnoId}
            onChange={(e) => setSelectedAlumnoId(Number(e.target.value))}
          >
            {alumnos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre} {!a.activo ? '(Desvinculado)' : ''}
              </option>
            ))}
          </select>
        </div>

        {adaptaciones.length > 0 && (
          <div style={{ marginTop: 8 }}>
            <strong style={{ fontSize: 13 }}>Rutinas adaptadas asignadas:</strong>{' '}
            {adaptaciones.map((a) => (
              <span key={a.id} className="badge" style={{ marginRight: 6 }}>
                {a.rutinaNombre} {a.notas ? `(${a.notas})` : ''}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Evolución</h3>
        <EvolutionPanel
          ejercicios={ejercicios}
          selectedEjercicioId={selectedEjId}
          onSelectEjercicio={setSelectedEjId}
          puntos={evolucion}
        />
      </div>

      <div className="card">
        <h3>Historial de Entrenamientos Realizados ({historial.length})</h3>
        {historial.length === 0 ? (
          <p style={{ color: '#64748b' }}>Sin sesiones registradas como realizadas.</p>
        ) : (
          historial.map((h) => (
            <div
              key={h.id}
              style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 14 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{new Date(h.fecha).toLocaleDateString()}</strong> —{' '}
                  {h.rutinaNombre || 'Sesión libre'}
                </div>
                {editingSesionId !== h.id && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => iniciarEdicion(h)}
                  >
                    Corregir registro
                  </button>
                )}
              </div>

              {editingSesionId === h.id ? (
                <div style={{ marginTop: 10 }}>
                  <label>Observaciones</label>
                  <input value={editObs} onChange={(e) => setEditObs(e.target.value)} />
                  {editRegistros.map((reg, idx) => (
                    <div key={idx} className="row-box" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 90 }}>
                        <label>Series</label>
                        <input
                          type="number"
                          min={1}
                          value={reg.seriesRealizadas}
                          onChange={(e) =>
                            setEditRegistros((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, seriesRealizadas: Number(e.target.value) } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 90 }}>
                        <label>Reps</label>
                        <input
                          type="number"
                          min={1}
                          value={reg.repeticionesRealizadas}
                          onChange={(e) =>
                            setEditRegistros((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? { ...x, repeticionesRealizadas: Number(e.target.value) }
                                  : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 100 }}>
                        <label>Carga ({reg.unidadCarga})</label>
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={reg.cargaUtilizada}
                          onChange={(e) =>
                            setEditRegistros((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, cargaUtilizada: Number(e.target.value) } : x,
                              ),
                            )
                          }
                        />
                      </div>
                      <div style={{ flex: 2, minWidth: 150 }}>
                        <label>Molestias</label>
                        <input
                          value={reg.molestias || ''}
                          onChange={(e) =>
                            setEditRegistros((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, molestias: e.target.value } : x)),
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" onClick={() => guardarEdicion(h.id)}>
                      Guardar corrección
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setEditingSesionId(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {h.observaciones && (
                    <p style={{ margin: '4px 0', color: '#475569' }}>{h.observaciones}</p>
                  )}
                  <ul style={{ marginBottom: 0 }}>
                    {h.registros.map((reg, i) => (
                      <li key={i}>
                        <strong>{reg.ejercicioNombre}</strong>: {reg.seriesRealizadas}x
                        {reg.repeticionesRealizadas} — Real:{' '}
                        <strong>
                          {reg.cargaUtilizada} {reg.unidadCarga}
                        </strong>
                        {reg.cargaObjetivoPlanificada !== null && (
                          <span style={{ color: '#64748b' }}>
                            {' '}
                            (Planificado: {reg.cargaObjetivoPlanificada} {reg.unidadCarga})
                          </span>
                        )}
                        {reg.molestias && (
                          <span style={{ color: '#b91c1c' }}> — Molestia: {reg.molestias}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
