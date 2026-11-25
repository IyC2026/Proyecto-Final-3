import { FormEvent, useEffect, useState } from 'react';
import { rutinaService } from '../../services/rutinaService';
import {
  Deportista,
  Ejercicio,
  EjercicioPlanificadoInput,
  Rutina,
  UnidadCarga,
} from '../../types/domain';

interface Props {
  rutinas: Rutina[];
  ejercicios: Ejercicio[];
  alumnos: Deportista[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function RutinasTab({ rutinas, ejercicios, alumnos, onReload, notify }: Props) {
  const alumnosActivos = alumnos.filter((a) => a.activo);
  const defaultEjId = ejercicios[0]?.id ?? 1;

  // Crear / editar rutina base con múltiples ejercicios
  const [editingRutinaId, setEditingRutinaId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [filas, setFilas] = useState<EjercicioPlanificadoInput[]>([
    { ejercicioId: defaultEjId, series: 4, repeticiones: 8, cargaObjetivo: 50, unidadCarga: 'kg', orden: 1 },
  ]);

  // Adaptar y asignar rutina base (multi-ejercicio)
  const [adaptRutinaId, setAdaptRutinaId] = useState<number>(rutinas[0]?.id ?? 0);
  const [adaptDeportistaId, setAdaptDeportistaId] = useState<number>(alumnosActivos[0]?.id ?? 0);
  const [adaptNotas, setAdaptNotas] = useState('');
  const [adaptFilas, setAdaptFilas] = useState<EjercicioPlanificadoInput[]>([]);

  useEffect(() => {
    if (!adaptRutinaId && rutinas.length > 0) {
      setAdaptRutinaId(rutinas[0].id);
    }
  }, [rutinas, adaptRutinaId]);

  useEffect(() => {
    if (!adaptDeportistaId && alumnosActivos.length > 0) {
      setAdaptDeportistaId(alumnosActivos[0].id);
    }
  }, [alumnosActivos, adaptDeportistaId]);

  useEffect(() => {
    const base = rutinas.find((r) => r.id === adaptRutinaId);
    if (base) {
      setAdaptFilas(
        base.ejercicios.map((e) => ({
          ejercicioId: e.ejercicioId,
          series: e.series,
          repeticiones: e.repeticiones,
          cargaObjetivo: e.cargaObjetivo,
          unidadCarga: e.unidadCarga,
          orden: e.orden,
        })),
      );
    }
  }, [adaptRutinaId, rutinas]);

  function agregarFila() {
    setFilas((prev) => [
      ...prev,
      {
        ejercicioId: defaultEjId,
        series: 3,
        repeticiones: 10,
        cargaObjetivo: 20,
        unidadCarga: 'kg',
        orden: prev.length + 1,
      },
    ]);
  }

  function actualizarFila(idx: number, patch: Partial<EjercicioPlanificadoInput>) {
    setFilas((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  }

  function quitarFila(idx: number) {
    setFilas((prev) =>
      prev.filter((_, i) => i !== idx).map((f, i) => ({ ...f, orden: i + 1 })),
    );
  }

  function iniciarEdicionRutina(r: Rutina) {
    setEditingRutinaId(r.id);
    setNombre(r.nombre);
    setDescripcion(r.descripcion);
    setFilas(
      r.ejercicios.map((e) => ({
        ejercicioId: e.ejercicioId,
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
        notify('Rutina base actualizada (el historial pasado permanece intacto — R13).');
      } else {
        await rutinaService.crear({ nombre, descripcion, ejercicios: filas });
        notify('Rutina base creada correctamente.');
      }
      setEditingRutinaId(null);
      setNombre('');
      setDescripcion('');
      setFilas([
        { ejercicioId: defaultEjId, series: 4, repeticiones: 8, cargaObjetivo: 50, unidadCarga: 'kg', orden: 1 },
      ]);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar rutina.', true);
    }
  }

  async function handleAdaptar(e: FormEvent) {
    e.preventDefault();
    if (!adaptRutinaId || !adaptDeportistaId) {
      notify('Seleccioná una rutina base y un deportista activo.', true);
      return;
    }
    try {
      await rutinaService.adaptar(adaptRutinaId, adaptDeportistaId, adaptNotas, adaptFilas);
      setAdaptNotas('');
      notify('Adaptación individual creada y asignada sin alterar la rutina base (R8, R10).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al adaptar rutina.', true);
    }
  }

  return (
    <div>
      <div className="grid">
        <div className="card">
          <h3>{editingRutinaId ? 'Editar Rutina Base' : 'Crear Rutina Base (R4, R19)'}</h3>
          <form onSubmit={handleGuardarRutina}>
            <label>Nombre de la rutina</label>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <label>Descripción</label>
            <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 13 }}>Ejercicios planificados</strong>
              <button type="button" className="secondary" onClick={agregarFila}>
                + Agregar ejercicio
              </button>
            </div>

            {filas.map((f, idx) => (
              <div key={idx} className="row-box">
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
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
                      onChange={(e) => actualizarFila(idx, { repeticiones: Number(e.target.value) })}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label>Carga obj.</label>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={f.cargaObjetivo}
                      onChange={(e) => actualizarFila(idx, { cargaObjetivo: Number(e.target.value) })}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label>Unidad</label>
                    <select
                      value={f.unidadCarga}
                      onChange={(e) =>
                        actualizarFila(idx, { unidadCarga: e.target.value as UnidadCarga })
                      }
                    >
                      <option value="kg">kg</option>
                      <option value="lb">lb</option>
                      <option value="corporal">corporal</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}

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
          <h3>Adaptar y Asignar a Deportista (R8, R9, R10)</h3>
          <form onSubmit={handleAdaptar}>
            <label>Rutina Base</label>
            <select
              value={adaptRutinaId}
              onChange={(e) => setAdaptRutinaId(Number(e.target.value))}
            >
              {rutinas.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>

            <label>Deportista activo</label>
            <select
              value={adaptDeportistaId}
              onChange={(e) => setAdaptDeportistaId(Number(e.target.value))}
            >
              {alumnosActivos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre} ({a.objetivo})
                </option>
              ))}
            </select>

            <label>Notas de la adaptación</label>
            <input
              value={adaptNotas}
              onChange={(e) => setAdaptNotas(e.target.value)}
              placeholder="Ej. Progresión de cargas semana 2"
            />

            <strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
              Parámetros personalizados (no modifican la rutina base)
            </strong>
            {adaptFilas.map((af, idx) => {
              const ejNombre =
                ejercicios.find((e) => e.id === af.ejercicioId)?.nombre ?? `Ej #${af.ejercicioId}`;
              return (
                <div key={idx} className="row-box">
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                    #{af.orden} {ejNombre}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <div style={{ flex: 1 }}>
                      <label>Series</label>
                      <input
                        type="number"
                        min={1}
                        value={af.series}
                        onChange={(e) =>
                          setAdaptFilas((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, series: Number(e.target.value) } : x)),
                          )
                        }
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Reps</label>
                      <input
                        type="number"
                        min={1}
                        value={af.repeticiones}
                        onChange={(e) =>
                          setAdaptFilas((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, repeticiones: Number(e.target.value) } : x,
                            ),
                          )
                        }
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Carga ({af.unidadCarga})</label>
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={af.cargaObjetivo}
                        onChange={(e) =>
                          setAdaptFilas((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, cargaObjetivo: Number(e.target.value) } : x,
                            ),
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <button type="submit">Adaptar y asignar</button>
          </form>
        </div>
      </div>

      <div className="card">
        <h3>Rutinas Base existentes</h3>
        {rutinas.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay rutinas base creadas.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Rutina</th>
                <th>Ejercicios</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rutinas.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.nombre}</strong>
                    {r.descripcion && (
                      <>
                        <br />
                        <small style={{ color: '#64748b' }}>{r.descripcion}</small>
                      </>
                    )}
                  </td>
                  <td>
                    {r.ejercicios.map((e) => (
                      <div key={e.orden} style={{ fontSize: 13 }}>
                        #{e.orden} {e.ejercicioNombre}: {e.series}x{e.repeticiones} ({e.cargaObjetivo}{' '}
                        {e.unidadCarga})
                      </div>
                    ))}
                  </td>
                  <td>
                    <button type="button" className="secondary" onClick={() => iniciarEdicionRutina(r)}>
                      Editar base
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
