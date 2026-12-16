import { useCallback, useEffect, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  EntrenamientoRealizado,
  EvolucionRutina,
  RegistroEjercicioInput,
} from '../../types/domain';
import { EvolutionPanel } from '../EvolutionPanel';
import { HistorialRegistrosPorDia } from '../HistorialRegistrosPorDia';
import { AgrupacionHistorial, agruparHistorial } from '../../utils/historialGrouping';
import { AutocompleteField } from './AutocompleteField';

interface Props {
  deportistas: Deportista[];
  notify: (msg: string, isError?: boolean) => void;
}

const HISTORY_PAGE_SIZE = 3;

export function SeguimientoTab({ deportistas, notify }: Props) {
  const [selectedDeportistaId, setSelectedDeportistaId] = useState<number>(0);
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);
  const [agrupacionHist, setAgrupacionHist] = useState<AgrupacionHistorial>('semana');
  const [evolucion, setEvolucion] = useState<EvolucionRutina | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const groupedHistory = agruparHistorial(historial, agrupacionHist);
  const sessionsForPaging = groupedHistory.flatMap((group) => group.sesiones);
  const historyPageCount = Math.ceil(sessionsForPaging.length / HISTORY_PAGE_SIZE);
  const currentHistoryPage = Math.min(historyPage, Math.max(historyPageCount, 1));
  const visibleSessions = sessionsForPaging.slice(
    (currentHistoryPage - 1) * HISTORY_PAGE_SIZE,
    currentHistoryPage * HISTORY_PAGE_SIZE,
  );
  const visibleHistoryGroups = agruparHistorial(visibleSessions, agrupacionHist);
  const sessionsPerGroup = new Map(
    groupedHistory.map((group) => [group.key, group.sesiones.length]),
  );

  // Edición de un registro de entrenamiento pasado (CU7)
  const [editingSesionId, setEditingSesionId] = useState<number | null>(null);
  const [editObs, setEditObs] = useState('');
  const [editRegistros, setEditRegistros] = useState<RegistroEjercicioInput[]>([]);

  useEffect(() => {
    if (historyPage !== currentHistoryPage) {
      setHistoryPage(currentHistoryPage);
    }
  }, [currentHistoryPage, historyPage]);

  const cargarTodo = useCallback(
    async (depId: number) => {
      try {
        const [adaps, hist, evo] = await Promise.all([
          rutinaService.listarPorDeportista(depId),
          entrenamientoService.historial(depId),
          entrenamientoService.evolucion(depId),
        ]);
        setAdaptaciones(adaps);
        setHistorial(hist);
        setEvolucion(evo);
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Error al cargar seguimiento.', true);
      }
    },
    [notify],
  );

  useEffect(() => {
    if (!selectedDeportistaId) return;
    cargarTodo(selectedDeportistaId);
  }, [selectedDeportistaId, cargarTodo]);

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
      await cargarTodo(selectedDeportistaId);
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
          <AutocompleteField
            id="follow-up-athlete-search"
            label="Seleccionar Deportista"
            placeholder="Escribí el nombre para buscar"
            options={deportistas.map((a) => ({
              id: a.id,
              label: `${a.nombre}${a.activo ? '' : ' (Desvinculado)'}`,
              detail: a.objetivo,
              searchText: a.nombre,
            }))}
            selectedId={selectedDeportistaId}
            onSelect={(id) => {
              setSelectedDeportistaId(id);
              setHistoryPage(1);
              setEditingSesionId(null);
            }}
          />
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
        {selectedDeportistaId ? (
          <EvolutionPanel evolucion={evolucion} />
        ) : (
          <p style={{ color: '#64748b' }}>Seleccioná un deportista para consultar su evolución.</p>
        )}
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <h3 style={{ margin: 0 }}>Historial de Entrenamientos Realizados ({historial.length})</h3>
          <select
            style={{ marginBottom: 0, width: 190 }}
            value={agrupacionHist}
            onChange={(e) => {
              setAgrupacionHist(e.target.value as AgrupacionHistorial);
              setHistoryPage(1);
            }}
          >
            <option value="semana">Agrupar por semana</option>
            <option value="mes">Agrupar por mes</option>
            <option value="anio">Agrupar por año</option>
            <option value="ninguna">Sin agrupar</option>
          </select>
        </div>
        {!selectedDeportistaId ? (
          <p style={{ color: '#64748b' }}>Seleccioná un deportista para consultar su historial.</p>
        ) : historial.length === 0 ? (
          <p style={{ color: '#64748b' }}>Sin sesiones registradas como realizadas.</p>
        ) : (
          visibleHistoryGroups.map((grupo) => (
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
                  <span>{sessionsPerGroup.get(grupo.key) ?? grupo.sesiones.length} sesión(es)</span>
                </div>
              )}
              {grupo.sesiones.map((h) => (
                <div
                  key={h.id}
                  style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 14 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong>{new Date(h.fecha).toLocaleDateString()}</strong> —{' '}
                      {h.rutinaNombre || 'Sesión libre'}
                    </div>
                    {editingSesionId !== h.id && (
                      <button type="button" className="secondary" onClick={() => iniciarEdicion(h)}>
                        Corregir registro
                      </button>
                    )}
                  </div>

                  {editingSesionId === h.id ? (
                    <div style={{ marginTop: 10 }}>
                      <label>Observaciones</label>
                      <input value={editObs} onChange={(e) => setEditObs(e.target.value)} />
                      {editRegistros.map((reg, idx) => (
                        <div
                          key={idx}
                          className="row-box"
                          style={{
                            display: 'flex',
                            gap: 8,
                            flexWrap: 'wrap',
                            alignItems: 'center',
                          }}
                        >
                          <label
                            style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}
                          >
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
                                    i === idx
                                      ? { ...x, seriesRealizadas: Number(e.target.value) }
                                      : x,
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
                                    i === idx
                                      ? { ...x, cargaUtilizada: Number(e.target.value) }
                                      : x,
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
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, molestias: e.target.value } : x,
                                  ),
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
        {selectedDeportistaId && historyPageCount > 1 && (
          <div className="pagination">
            <span>
              Mostrando {(currentHistoryPage - 1) * HISTORY_PAGE_SIZE + 1}–
              {Math.min(currentHistoryPage * HISTORY_PAGE_SIZE, sessionsForPaging.length)} de{' '}
              {sessionsForPaging.length}
            </span>
            <nav aria-label="Paginación del historial de entrenamientos">
              <button
                type="button"
                className="secondary"
                onClick={() => setHistoryPage(currentHistoryPage - 1)}
                disabled={currentHistoryPage === 1}
              >
                Anterior
              </button>
              <span aria-current="page">
                Página {currentHistoryPage} de {historyPageCount}
              </span>
              <button
                type="button"
                className="secondary"
                onClick={() => setHistoryPage(currentHistoryPage + 1)}
                disabled={currentHistoryPage === historyPageCount}
              >
                Siguiente
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
