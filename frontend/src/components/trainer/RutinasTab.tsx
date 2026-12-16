import { FormEvent, useEffect, useState } from 'react';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EjercicioPlanificadoInput,
  Rutina,
} from '../../types/domain';
import { RutinaTablaPorDias } from '../RutinaTablaPorDias';
import { AutocompleteField } from './AutocompleteField';

interface Props {
  rutinas: Rutina[];
  ejercicios: Ejercicio[];
  deportistas: Deportista[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

const DIAS_SUGERIDOS = ['Día 1', 'Día 2', 'Día 3', 'Día 4', 'Día 5', 'Día 6', 'Día 7'];
const ROUTINES_PER_PAGE = 3;

const normalizarDia = (dia?: string) => {
  if (!dia) return 'Día 1';
  if (DIAS_SUGERIDOS.includes(dia)) return dia;
  const num = dia.replace(/^Día\s+/i, '').trim();
  const candidato = `Día ${num}`;
  return DIAS_SUGERIDOS.includes(candidato) ? candidato : 'Día 1';
};

export function RutinasTab({ rutinas, ejercicios, deportistas, onReload, notify }: Props) {
  const deportistasActivos = deportistas.filter((a) => a.activo);
  const rutinasActivas = rutinas.filter((r) => r.activo);
  const defaultEjId = ejercicios[0]?.id ?? 1;

  const [verEliminadas, setVerEliminadas] = useState(false);
  const [todasRutinas, setTodasRutinas] = useState<Rutina[]>(rutinas);
  const [rutinasExpandidas, setRutinasExpandidas] = useState<Record<number, boolean>>({});
  const [routinePage, setRoutinePage] = useState(1);
  const rutinasBase = verEliminadas ? todasRutinas : rutinasActivas;
  const totalRoutinePages = Math.ceil(rutinasBase.length / ROUTINES_PER_PAGE);
  const currentRoutinePage = Math.min(routinePage, Math.max(totalRoutinePages, 1));
  const rutinasBasePagina = rutinasBase.slice(
    (currentRoutinePage - 1) * ROUTINES_PER_PAGE,
    currentRoutinePage * ROUTINES_PER_PAGE,
  );

  const toggleRutina = (id: number) => {
    setRutinasExpandidas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const [editingRutinaId, setEditingRutinaId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [filas, setFilas] = useState<EjercicioPlanificadoInput[]>([
    {
      ejercicioId: defaultEjId,
      dia: 'Día 1',
      series: 4,
      repeticiones: 8,
      cargaObjetivo: 50,
      unidadCarga: 'kg',
      orden: 1,
    },
  ]);

  const [asignarRutinaId, setAsignarRutinaId] = useState<number>(0);
  const [asignarDeportistaId, setAsignarDeportistaId] = useState<number>(0);

  // Asignaciones por deportista (activas + historial de desasociadas)
  const [asigDeportistaId, setAsigDeportistaId] = useState<number>(0);
  const [asignaciones, setAsignaciones] = useState<AdaptacionIndividual[]>([]);
  const [verHistorialAsig, setVerHistorialAsig] = useState<boolean>(false);
  const [asigExpandidas, setAsigExpandidas] = useState<Record<number, boolean>>({});

  // Editor de adaptación sobre una rutina ya asignada
  const [editingAsigId, setEditingAsigId] = useState<number | null>(null);
  const [editAsigNotas, setEditAsigNotas] = useState('');
  const [editAsigFilas, setEditAsigFilas] = useState<EjercicioPlanificadoInput[]>([]);

  useEffect(() => {
    if (verEliminadas) {
      rutinaService
        .listar(true)
        .then(setTodasRutinas)
        .catch(() => {});
    } else {
      setTodasRutinas(rutinas);
    }
  }, [verEliminadas, rutinas]);

  useEffect(() => {
    if (routinePage !== currentRoutinePage) {
      setRoutinePage(currentRoutinePage);
    }
  }, [currentRoutinePage, routinePage]);

  const cargarAsignaciones = (depId: number) => {
    if (!depId) return;
    rutinaService
      .listarPorDeportista(depId, true)
      .then(setAsignaciones)
      .catch(() => {});
  };

  useEffect(() => {
    cargarAsignaciones(asigDeportistaId);
    setEditingAsigId(null);
  }, [asigDeportistaId]);

  function recalcularOrdenPorDia(lista: EjercicioPlanificadoInput[]): EjercicioPlanificadoInput[] {
    const contador = new Map<string, number>();
    return lista.map((f) => {
      const dia = f.dia || 'Día 1';
      const next = (contador.get(dia) ?? 0) + 1;
      contador.set(dia, next);
      return { ...f, dia, orden: next };
    });
  }

  function agregarFila(diaPreset?: string) {
    const ultimoDia = diaPreset || normalizarDia(filas[filas.length - 1]?.dia);
    setFilas((prev) =>
      recalcularOrdenPorDia([
        ...prev,
        {
          ejercicioId: defaultEjId,
          dia: ultimoDia,
          series: 3,
          repeticiones: 10,
          cargaObjetivo: 20,
          unidadCarga: 'kg',
          orden: 1,
        },
      ]),
    );
  }

  function actualizarFila(idx: number, patch: Partial<EjercicioPlanificadoInput>) {
    setFilas((prev) => {
      const next = prev.map((f, i) => (i === idx ? { ...f, ...patch } : f));
      return patch.dia !== undefined ? recalcularOrdenPorDia(next) : next;
    });
  }

  function quitarFila(idx: number) {
    setFilas((prev) => recalcularOrdenPorDia(prev.filter((_, i) => i !== idx)));
  }

  function iniciarEdicionRutina(r: Rutina) {
    setEditingRutinaId(r.id);
    setNombre(r.nombre);
    setDescripcion(r.descripcion);
    setFilas(
      r.ejercicios.map((e) => ({
        ejercicioId: e.ejercicioId,
        dia: normalizarDia(e.dia),
        series: e.series,
        repeticiones: e.repeticiones,
        cargaObjetivo: e.cargaObjetivo,
        unidadCarga: e.unidadCarga,
        orden: e.orden,
      })),
    );
  }

  async function handleGuardarRutina(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingRutinaId) {
        await rutinaService.actualizar(editingRutinaId, { nombre, descripcion, ejercicios: filas });
        notify('Rutina base actualizada (el historial pasado permanece intacto).');
      } else {
        await rutinaService.crear({ nombre, descripcion, ejercicios: filas });
        notify('Rutina base creada correctamente.');
      }
      setEditingRutinaId(null);
      setNombre('');
      setDescripcion('');
      setFilas([
        {
          ejercicioId: defaultEjId,
          dia: 'Día 1',
          series: 4,
          repeticiones: 8,
          cargaObjetivo: 50,
          unidadCarga: 'kg',
          orden: 1,
        },
      ]);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar rutina.', true);
    }
  }

  async function handleAsociarRutina(e: FormEvent) {
    e.preventDefault();
    if (!asignarRutinaId || !asignarDeportistaId) {
      notify('Seleccioná una rutina base y un deportista activo.', true);
      return;
    }
    try {
      await rutinaService.adaptar(asignarRutinaId, asignarDeportistaId, '');
      if (asignarDeportistaId === asigDeportistaId) {
        cargarAsignaciones(asigDeportistaId);
      } else {
        setAsigDeportistaId(asignarDeportistaId);
      }
      notify('Rutina asociada al deportista. Podés adaptarla abajo en Rutinas Asignadas.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al asociar rutina.', true);
    }
  }

  function iniciarEdicionAsignacion(a: AdaptacionIndividual) {
    const ordenados = [...a.ejercicios].sort((x, y) => {
      const cmpDia = (x.dia || 'Día 1').localeCompare(y.dia || 'Día 1', 'es', { numeric: true });
      return cmpDia !== 0 ? cmpDia : x.orden - y.orden;
    });
    setEditingAsigId(a.id);
    setEditAsigNotas(a.notas || '');
    setEditAsigFilas(
      ordenados.map((e) => ({
        ejercicioId: e.ejercicioId,
        dia: e.dia || 'Día 1',
        series: e.series,
        repeticiones: e.repeticiones,
        cargaObjetivo: e.cargaObjetivo,
        unidadCarga: e.unidadCarga,
        orden: e.orden,
        nota: e.nota || '',
      })),
    );
    setAsigExpandidas((prev) => ({ ...prev, [a.id]: true }));
  }

  async function handleGuardarAdaptacion(e: FormEvent, adaptacionId: number) {
    e.preventDefault();
    try {
      await rutinaService.actualizarAdaptacion(adaptacionId, editAsigNotas, editAsigFilas);
      setEditingAsigId(null);
      cargarAsignaciones(asigDeportistaId);
      notify('Adaptación guardada sin modificar la rutina base ni a otros deportistas (R8, R10).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar adaptación.', true);
    }
  }

  return (
    <div>
      <div>
        <div className="card">
          <h3>{editingRutinaId ? 'Editar Rutina Base' : 'Crear Rutina Base'}</h3>
          <form onSubmit={handleGuardarRutina}>
            <label>Nombre de la rutina</label>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <label>Descripción</label>
            <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <strong style={{ fontSize: 13 }}>Ejercicios por día</strong>
              <button type="button" className="secondary" onClick={() => agregarFila()}>
                + Agregar ejercicio
              </button>
            </div>

            <div className="routine-exercise-grid">
              {filas.map((f, idx) => (
                <div key={idx} className="row-box">
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                    <select
                      style={{ marginBottom: 0, width: 95 }}
                      value={normalizarDia(f.dia)}
                      onChange={(e) => actualizarFila(idx, { dia: e.target.value })}
                    >
                      {DIAS_SUGERIDOS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <span className="badge">#{f.orden}</span>
                    <select
                      style={{ marginBottom: 0, flex: 1 }}
                      value={f.ejercicioId}
                      onChange={(e) => actualizarFila(idx, { ejercicioId: Number(e.target.value) })}
                    >
                      {ejercicios.map((ej) => (
                        <option key={ej.id} value={ej.id}>
                          {ej.nombre} ({ej.grupoMuscular})
                        </option>
                      ))}
                    </select>
                    {filas.length > 1 && (
                      <button type="button" className="danger" onClick={() => quitarFila(idx)}>
                        X
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <div style={{ flex: 1 }}>
                      <label>Series</label>
                      <input
                        type="number"
                        min={1}
                        value={f.series}
                        onChange={(e) => actualizarFila(idx, { series: Number(e.target.value) })}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Reps</label>
                      <input
                        type="number"
                        min={1}
                        value={f.repeticiones}
                        onChange={(e) =>
                          actualizarFila(idx, { repeticiones: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit">
                {editingRutinaId ? 'Guardar cambios' : 'Crear rutina base'}
              </button>
              {editingRutinaId && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setEditingRutinaId(null);
                    setNombre('');
                    setDescripcion('');
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Asociar Rutina a Deportista</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
            Elegí una rutina base y asignala a un deportista. Si querés personalizarla o agregarle
            notas, hacelo luego desde la sección de abajo.
          </p>
          <form onSubmit={handleAsociarRutina}>
            <AutocompleteField
              id="routine-search"
              label="Rutina Base"
              placeholder="Escribí el nombre de la rutina"
              options={rutinasActivas.map((r) => ({ id: r.id, label: r.nombre }))}
              selectedId={asignarRutinaId}
              onSelect={setAsignarRutinaId}
            />

            <AutocompleteField
              id="athlete-search"
              label="Deportista activo"
              placeholder="Escribí el nombre o el objetivo"
              options={deportistasActivos.map((a) => ({
                id: a.id,
                label: a.nombre,
                detail: a.objetivo,
                searchText: a.nombre,
              }))}
              selectedId={asignarDeportistaId}
              onSelect={setAsignarDeportistaId}
            />

            <button type="submit">Asociar rutina</button>
          </form>
        </div>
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
          <h3 style={{ margin: 0 }}>Rutina Asignada por Deportista</h3>
          <label
            style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
          >
            <input
              type="checkbox"
              style={{ width: 'auto', margin: 0 }}
              checked={verHistorialAsig}
              onChange={(e) => setVerHistorialAsig(e.target.checked)}
            />
            Mostrar historial de desasociadas
          </label>
        </div>

        <div style={{ maxWidth: 380, marginBottom: 12 }}>
          <AutocompleteField
            id="assigned-routines-athlete-search"
            label="Seleccionar Deportista"
            placeholder="Escribí el nombre para buscar"
            options={deportistas.map((a) => ({
              id: a.id,
              label: `${a.nombre}${a.activo ? '' : ' (Desvinculado)'}`,
              detail: a.objetivo,
              searchText: a.nombre,
            }))}
            selectedId={asigDeportistaId}
            onSelect={(id) => {
              setAsigDeportistaId(id);
              setAsignaciones([]);
            }}
          />
        </div>

        {!asigDeportistaId ? (
          <p style={{ color: '#64748b' }}>Buscá y seleccioná un deportista para ver sus rutinas.</p>
        ) : asignaciones.filter((a) => (verHistorialAsig ? true : a.activa)).length === 0 ? (
          <p style={{ color: '#64748b' }}>Este deportista no tiene rutinas asignadas.</p>
        ) : (
          asignaciones
            .filter((a) => (verHistorialAsig ? true : a.activa))
            .map((a) => {
              const expandida = !!asigExpandidas[a.id];
              return (
                <div
                  key={a.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: 12,
                    marginBottom: 10,
                    opacity: a.activa ? 1 : 0.7,
                  }}
                >
                  <div
                    onClick={() => setAsigExpandidas((prev) => ({ ...prev, [a.id]: !prev[a.id] }))}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 13, color: '#64748b', width: 14 }}>
                        {expandida ? '▼' : '▶'}
                      </span>
                      <div>
                        <strong>{a.rutinaNombre}</strong>{' '}
                        <span className={`badge ${a.activa ? '' : 'inactive'}`}>
                          {a.activa ? 'Asociada' : 'Desasociada'}
                        </span>
                        {a.notas && (
                          <span style={{ fontSize: 13, color: '#475569', marginLeft: 8 }}>
                            — {a.notas}
                          </span>
                        )}
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                          Asignada: {new Date(a.fechaAsignacion).toLocaleDateString()}
                          {a.fechaDesasignacion &&
                            ` · Desasociada: ${new Date(a.fechaDesasignacion).toLocaleDateString()}`}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                      {a.activa ? (
                        <>
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => iniciarEdicionAsignacion(a)}
                          >
                            Adaptar / Editar
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={async () => {
                              try {
                                await rutinaService.desasignarAdaptacion(a.id);
                                if (editingAsigId === a.id) setEditingAsigId(null);
                                cargarAsignaciones(asigDeportistaId);
                                notify(`Rutina "${a.rutinaNombre}" desasociada del deportista.`);
                              } catch (err) {
                                notify(err instanceof Error ? err.message : 'Error', true);
                              }
                            }}
                          >
                            Desasociar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await rutinaService.reasignarAdaptacion(a.id);
                              cargarAsignaciones(asigDeportistaId);
                              notify(`Rutina "${a.rutinaNombre}" vuelta a asociar.`);
                            } catch (err) {
                              notify(err instanceof Error ? err.message : 'Error', true);
                            }
                          }}
                        >
                          Volver a asociar
                        </button>
                      )}
                    </div>
                  </div>

                  {editingAsigId === a.id &&
                    (() => {
                      const updateRow = (
                        flatIdx: number,
                        patch: Partial<EjercicioPlanificadoInput>,
                      ) => {
                        setEditAsigFilas((prev) => {
                          const next = prev.map((x, i) => (i === flatIdx ? { ...x, ...patch } : x));
                          return patch.dia !== undefined ? recalcularOrdenPorDia(next) : next;
                        });
                      };

                      const agregarEjercicioAdaptacion = () => {
                        const ultimoDia = normalizarDia(
                          editAsigFilas[editAsigFilas.length - 1]?.dia,
                        );
                        setEditAsigFilas((prev) =>
                          recalcularOrdenPorDia([
                            ...prev,
                            {
                              ejercicioId: defaultEjId,
                              dia: ultimoDia,
                              series: 3,
                              repeticiones: 10,
                              cargaObjetivo: 20,
                              unidadCarga: 'kg',
                              orden: 1,
                              nota: '',
                            },
                          ]),
                        );
                      };

                      const quitarEjercicioAdaptacion = (flatIdx: number) => {
                        setEditAsigFilas((prev) =>
                          recalcularOrdenPorDia(prev.filter((_, i) => i !== flatIdx)),
                        );
                      };

                      return (
                        <form
                          onSubmit={(e) => handleGuardarAdaptacion(e, a.id)}
                          style={{
                            marginTop: 12,
                            paddingTop: 12,
                            borderTop: '1px solid #cbd5e1',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: 10,
                              flexWrap: 'wrap',
                              gap: 8,
                            }}
                          >
                            <h4 style={{ margin: 0 }}>Adaptar rutina asignada</h4>
                            <button
                              type="button"
                              className="secondary"
                              onClick={agregarEjercicioAdaptacion}
                            >
                              + Agregar ejercicio
                            </button>
                          </div>

                          <table>
                            <thead>
                              <tr>
                                <th style={{ width: '13%' }}>Día</th>
                                <th style={{ width: '7%' }}>Orden</th>
                                <th>Ejercicio y Nota</th>
                                <th style={{ width: '10%' }}>Series</th>
                                <th style={{ width: '10%' }}>Reps</th>
                                <th style={{ width: '6%' }}></th>
                              </tr>
                            </thead>
                            <tbody>
                              {editAsigFilas.map((item, flatIdx) => (
                                <tr key={flatIdx}>
                                  <td>
                                    <select
                                      style={{ marginBottom: 0 }}
                                      value={normalizarDia(item.dia)}
                                      onChange={(e) => updateRow(flatIdx, { dia: e.target.value })}
                                    >
                                      {DIAS_SUGERIDOS.map((d) => (
                                        <option key={d} value={d}>
                                          {d}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td style={{ verticalAlign: 'middle' }}>#{item.orden}</td>
                                  <td>
                                    <select
                                      style={{ marginBottom: 6 }}
                                      value={item.ejercicioId}
                                      onChange={(e) =>
                                        updateRow(flatIdx, {
                                          ejercicioId: Number(e.target.value),
                                        })
                                      }
                                    >
                                      {ejercicios.map((ej) => (
                                        <option key={ej.id} value={ej.id}>
                                          {ej.nombre} ({ej.grupoMuscular})
                                        </option>
                                      ))}
                                    </select>
                                    <input
                                      style={{ marginBottom: 0, fontSize: 12 }}
                                      value={item.nota || ''}
                                      onChange={(e) => updateRow(flatIdx, { nota: e.target.value })}
                                      placeholder="Nota para este ejercicio (ej. pausa 2 seg / bajar peso)"
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      min={1}
                                      style={{ marginBottom: 0 }}
                                      value={item.series}
                                      onChange={(e) =>
                                        updateRow(flatIdx, { series: Number(e.target.value) })
                                      }
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      min={1}
                                      style={{ marginBottom: 0 }}
                                      value={item.repeticiones}
                                      onChange={(e) =>
                                        updateRow(flatIdx, {
                                          repeticiones: Number(e.target.value),
                                        })
                                      }
                                    />
                                  </td>
                                  <td style={{ verticalAlign: 'middle' }}>
                                    {editAsigFilas.length > 1 && (
                                      <button
                                        type="button"
                                        className="danger"
                                        title="Quitar ejercicio"
                                        onClick={() => quitarEjercicioAdaptacion(flatIdx)}
                                      >
                                        X
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>

                          <div style={{ marginTop: 12 }}>
                            <label>Notas generales de la adaptación</label>
                            <input
                              value={editAsigNotas}
                              onChange={(e) => setEditAsigNotas(e.target.value)}
                              placeholder="Ej. Progresión de cargas semana 2"
                            />
                          </div>

                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="submit">Guardar adaptación</button>
                            <button
                              type="button"
                              className="secondary"
                              onClick={() => setEditingAsigId(null)}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      );
                    })()}

                  {expandida && editingAsigId !== a.id && (
                    <div style={{ marginTop: 10 }}>
                      <RutinaTablaPorDias ejercicios={a.ejercicios} />
                    </div>
                  )}
                </div>
              );
            })
        )}
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <h3 style={{ margin: 0 }}>Rutinas Base existentes</h3>
          <label
            style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
          >
            <input
              type="checkbox"
              style={{ width: 'auto', margin: 0 }}
              checked={verEliminadas}
              onChange={(e) => {
                setRoutinePage(1);
                setVerEliminadas(e.target.checked);
              }}
            />
            Ver eliminadas
          </label>
        </div>

        {rutinasBase.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay rutinas base creadas.</p>
        ) : (
          rutinasBasePagina.map((r) => {
            const expandida = !!rutinasExpandidas[r.id];
            return (
              <div
                key={r.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: 14,
                  marginBottom: 10,
                  opacity: r.activo ? 1 : 0.65,
                }}
              >
                <div
                  onClick={() => toggleRutina(r.id)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 13, color: '#64748b', width: 14 }}>
                      {expandida ? '▼' : '▶'}
                    </span>
                    <div>
                      <strong style={{ fontSize: 16 }}>{r.nombre}</strong>{' '}
                      <span className="badge">{r.ejercicios.length} ej.</span>
                      {!r.activo && (
                        <>
                          {' '}
                          <span className="badge inactive">Eliminada</span>
                        </>
                      )}
                      {r.descripcion && (
                        <div style={{ fontSize: 13, color: '#64748b' }}>{r.descripcion}</div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    {r.activo ? (
                      <>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => iniciarEdicionRutina(r)}
                        >
                          Editar base
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={async () => {
                            try {
                              await rutinaService.eliminar(r.id);
                              await onReload();
                              notify(
                                `Rutina "${r.nombre}" eliminada (el historial pasado se conserva — R13).`,
                              );
                            } catch (err) {
                              notify(
                                err instanceof Error ? err.message : 'Error al eliminar rutina.',
                                true,
                              );
                            }
                          }}
                        >
                          Eliminar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await rutinaService.reactivar(r.id);
                            await onReload();
                            notify(`Rutina "${r.nombre}" reactivada.`);
                          } catch (err) {
                            notify(
                              err instanceof Error ? err.message : 'Error al reactivar rutina.',
                              true,
                            );
                          }
                        }}
                      >
                        Reactivar
                      </button>
                    )}
                  </div>
                </div>

                {expandida && (
                  <div style={{ marginTop: 12 }}>
                    <RutinaTablaPorDias ejercicios={r.ejercicios} />
                  </div>
                )}
              </div>
            );
          })
        )}
        {totalRoutinePages > 1 && (
          <div className="pagination">
            <span>
              Mostrando {(currentRoutinePage - 1) * ROUTINES_PER_PAGE + 1}–
              {Math.min(currentRoutinePage * ROUTINES_PER_PAGE, rutinasBase.length)} de{' '}
              {rutinasBase.length}
            </span>
            <nav aria-label="Paginación de rutinas base">
              <button
                type="button"
                className="secondary"
                onClick={() => setRoutinePage(currentRoutinePage - 1)}
                disabled={currentRoutinePage === 1}
              >
                Anterior
              </button>
              <span aria-current="page">
                Página {currentRoutinePage} de {totalRoutinePages}
              </span>
              <button
                type="button"
                className="secondary"
                onClick={() => setRoutinePage(currentRoutinePage + 1)}
                disabled={currentRoutinePage === totalRoutinePages}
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
