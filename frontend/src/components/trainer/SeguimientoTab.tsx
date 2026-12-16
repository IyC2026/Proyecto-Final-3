import { useCallback, useEffect, useRef, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EjercicioPlanificado,
  EntrenamientoRealizado,
  EvolucionRutina,
} from '../../types/domain';
import { EvolutionPanel } from '../EvolutionPanel';
import { HistorialRegistrosPorDia } from '../HistorialRegistrosPorDia';
import type { AgrupacionHistorial } from '../../utils/historialGrouping';
import { Pagination } from '../Pagination';
import { useGroupedHistoryPagination } from '../../hooks/useGroupedHistoryPagination';
import { AutocompleteField } from './AutocompleteField';
import { CorreccionSesionForm, type RegistroEditable } from './seguimiento/CorreccionSesionForm';

interface Props {
  deportistas: Deportista[];
  ejercicios: Ejercicio[];
  notify: (msg: string, isError?: boolean) => void;
}

const HISTORY_PAGE_SIZE = 3;

export function SeguimientoTab({ deportistas, ejercicios, notify }: Props) {
  const [selectedDeportistaId, setSelectedDeportistaId] = useState<number>(0);
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);
  const [agrupacionHist, setAgrupacionHist] = useState<AgrupacionHistorial>('semana');
  const [evolucion, setEvolucion] = useState<EvolucionRutina | null>(null);
  const { visibleGroups, sessionsPerGroup, totalItems, pagination } = useGroupedHistoryPagination(
    historial,
    agrupacionHist,
    HISTORY_PAGE_SIZE,
  );

  // Edición de un registro de entrenamiento pasado (CU7)
  const [editingSesionId, setEditingSesionId] = useState<number | null>(null);
  const [editObs, setEditObs] = useState('');
  const [editRegistros, setEditRegistros] = useState<RegistroEditable[]>([]);
  const nextLocalIdRef = useRef(1);

  const generarLocalId = () => {
    const id = nextLocalIdRef.current;
    nextLocalIdRef.current += 1;
    return id;
  };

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
        localId: generarLocalId(),
        ejercicioId: r.ejercicioId,
        ejercicioNombre: r.ejercicioNombre,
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
        esNuevo: false,
      })),
    );
  }

  function actualizarRegistro(index: number, patch: Partial<RegistroEditable>) {
    setEditRegistros((prev) =>
      prev.map((registro, i) => (i === index ? { ...registro, ...patch } : registro)),
    );
  }

  function agregarEjercicioCatalogo() {
    setEditRegistros((prev) => [
      ...prev,
      {
        localId: generarLocalId(),
        ejercicioId: 0,
        ejercicioNombre: '',
        dia: 'Extra',
        orden: 999,
        seriesRealizadas: 3,
        repeticionesRealizadas: 10,
        cargaUtilizada: 0,
        unidadCarga: 'kg',
        cargaObjetivoPlanificada: null,
        completado: true,
        esExtra: true,
        molestias: '',
        esNuevo: true,
      },
    ]);
  }

  function agregarEjercicioRutina(planificado: EjercicioPlanificado) {
    setEditRegistros((prev) => [
      ...prev,
      {
        localId: generarLocalId(),
        ejercicioId: planificado.ejercicioId,
        ejercicioNombre: planificado.ejercicioNombre,
        dia: planificado.dia || 'Día 1',
        orden: planificado.orden,
        seriesRealizadas: planificado.series,
        repeticionesRealizadas: planificado.repeticiones,
        cargaUtilizada: planificado.cargaObjetivo ?? 0,
        unidadCarga: planificado.unidadCarga || 'kg',
        cargaObjetivoPlanificada: planificado.cargaObjetivo ?? null,
        completado: true,
        esExtra: false,
        molestias: '',
        esNuevo: false,
      },
    ]);
  }

  function eliminarRegistro(index: number) {
    setEditRegistros((prev) => prev.filter((_, i) => i !== index));
  }

  async function guardarEdicion(id: number) {
    if (editRegistros.length === 0) {
      notify('La sesión debe tener al menos un ejercicio registrado.', true);
      return;
    }
    if (editRegistros.some((registro) => !registro.ejercicioId || registro.ejercicioId <= 0)) {
      notify('Seleccioná un ejercicio en cada fila agregada antes de guardar.', true);
      return;
    }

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
              pagination.setPage(1);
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
              pagination.setPage(1);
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
          visibleGroups.map((grupo) => (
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
              {grupo.sesiones.map((h) => {
                const adaptacionSesion = adaptaciones.find((a) => a.rutinaBaseId === h.rutinaId);
                return (
                  <div
                    key={h.id}
                    style={{
                      borderBottom: '1px solid #e2e8f0',
                      paddingBottom: 14,
                      marginBottom: 14,
                    }}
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
                      <CorreccionSesionForm
                        observaciones={editObs}
                        registros={editRegistros}
                        ejercicios={ejercicios}
                        ejerciciosRutina={adaptacionSesion?.ejercicios}
                        onObservacionesChange={setEditObs}
                        onRegistroChange={actualizarRegistro}
                        onAgregarEjercicioCatalogo={agregarEjercicioCatalogo}
                        onAgregarEjercicioRutina={agregarEjercicioRutina}
                        onEliminarRegistro={eliminarRegistro}
                        onGuardar={() => guardarEdicion(h.id)}
                        onCancelar={() => setEditingSesionId(null)}
                      />
                    ) : (
                      <>
                        {h.observaciones && (
                          <p style={{ margin: '4px 0', color: '#475569' }}>{h.observaciones}</p>
                        )}
                        <HistorialRegistrosPorDia registros={h.registros} />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
        {selectedDeportistaId && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={totalItems}
            pageSize={HISTORY_PAGE_SIZE}
            ariaLabel="Paginación del historial de entrenamientos"
            onPageChange={pagination.setPage}
          />
        )}
      </div>
    </div>
  );
}
