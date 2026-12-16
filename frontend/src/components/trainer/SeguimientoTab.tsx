import { useEffect, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  EvolucionRutina,
  RegistroEjercicioInput,
} from '../../types/domain';
import { EvolutionPanel } from '../EvolutionPanel';
import { HistorialRegistrosPorDia } from '../HistorialRegistrosPorDia';
import { AgrupacionHistorial, agruparHistorial } from '../../utils/historialGrouping';

interface Props {
  deportistas: Deportista[];
  ejercicios: Ejercicio[];
  notify: (msg: string, isError?: boolean) => void;
}

export function SeguimientoTab({ deportistas, ejercicios, notify }: Props) {
  const [selectedDeportistaId, setSelectedDeportistaId] = useState<number>(
    deportistas[0]?.id ?? 0,
  );
  const [selectedEjId, setSelectedEjId] = useState<number | ''>('');
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);
  const [agrupacionHist, setAgrupacionHist] = useState<AgrupacionHistorial>('semana');
  const [evolucion, setEvolucion] = useState<EvolucionRutina | null>(null);

  // Edición de un registro de entrenamiento pasado (CU7)
  const [editingSesionId, setEditingSesionId] = useState<number | null>(null);
  const [editObs, setEditObs] = useState('');
  const [editRegistros, setEditRegistros] = useState<RegistroEjercicioInput[]>([]);

  useEffect(() => {
    if (!selectedDeportistaId && deportistas.length > 0) {
      setSelectedDeportistaId(deportistas[0].id);
    }
  }, [deportistas, selectedDeportistaId]);

  useEffect(() => {
    if (!selectedDeportistaId) return;
    cargarTodo(selectedDeportistaId, selectedEjId);
  }, [selectedDeportistaId, selectedEjId]);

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
        dia: r.dia,
        orden: r.orden,
        seriesRealizadas: r.seriesRealizadas,
        repeticionesRealizadas: r.repeticionesRealizadas,
        cargaUtilizada: r.cargaUtilizada,
        unidadCarga: r.unidadCarga,
        cargaObjetivoPlanificada: r.cargaObjetivoPlanificada,
        completado: r.completado,
        esExtra: r.esExtra,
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
      await cargarTodo(selectedDeportistaId, selectedEjId);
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
            value={selectedDeportistaId}
            onChange={(e) => setSelectedDeportistaId(Number(e.target.value))}
          >
            {deportistas.map((a) => (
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
        <h3>Evolución por Rutina Vigente</h3>
        <EvolutionPanel evolucion={evolucion} />
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0 }}>Historial de Entrenamientos Realizados ({historial.length})</h3>
          <select
            style={{ marginBottom: 0, width: 190 }}
            value={agrupacionHist}
            onChange={(e) => setAgrupacionHist(e.target.value as AgrupacionHistorial)}
          >
            <option value="semana">Agrupar por semana</option>
            <option value="mes">Agrupar por mes</option>
            <option value="anio">Agrupar por año</option>
            <option value="ninguna">Sin agrupar</option>
          </select>
        </div>
        {historial.length === 0 ? (
          <p style={{ color: '#64748b' }}>Sin sesiones registradas como realizadas.</p>
        ) : (
          agruparHistorial(historial, agrupacionHist).map((grupo) => (
            <div key={grupo.key} style={{ marginBottom: 16 }}>
              {grupo.titulo && (
                <div
                  style={{
                    background: '#f1f5f9',
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 13,
                    color: '#1e293b',
                    marginBottom: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{grupo.titulo}</span>
                  <span>{grupo.sesiones.length} sesión(es)</span>
                </div>
              )}
              {grupo.sesiones.map((h) => (
                <div
                  key={h.id}
                  style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 14 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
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
                        <div key={idx} className="row-box" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
                            <input
                              type="checkbox"
                              style={{ width: 'auto', margin: 0 }}
                              checked={reg.completado ?? true}
                              onChange={(e) =>
                                setEditRegistros((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, completado: e.target.checked } : x,
                                  ),
                                )
                              }
                            />
                            Realizado
                          </label>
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
                      <HistorialRegistrosPorDia registros={h.registros} />
                    </>
                  )}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
