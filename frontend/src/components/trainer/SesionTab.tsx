import { useEffect, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  UnidadCarga,
} from '../../types/domain';

interface Props {
  alumnos: Deportista[];
  ejercicios: Ejercicio[];
  onSaved: (deportistaId: number) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

interface FilaRegistro {
  completado: boolean;
  ejercicioId: number;
  ejercicioNombre: string;
  seriesRealizadas: number;
  repeticionesRealizadas: number;
  cargaObjetivoPlanificada: number | null;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  molestias: string;
}

export function SesionTab({ alumnos, ejercicios, onSaved, notify }: Props) {
  const alumnosActivos = alumnos.filter((a) => a.activo);
  const [deportistaId, setDeportistaId] = useState<number>(alumnosActivos[0]?.id ?? 0);
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [selectedAdaptacionId, setSelectedAdaptacionId] = useState<number>(0);
  const [sesionesEnProgreso, setSesionesEnProgreso] = useState<EntrenamientoRealizado[]>([]);
  const [sesionActiva, setSesionActiva] = useState<EntrenamientoRealizado | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const [filas, setFilas] = useState<FilaRegistro[]>([]);

  useEffect(() => {
    if (!deportistaId && alumnosActivos.length > 0) {
      setDeportistaId(alumnosActivos[0].id);
    }
  }, [alumnosActivos, deportistaId]);

  useEffect(() => {
    if (!deportistaId) return;
    cargarContextoDeportista(deportistaId);
  }, [deportistaId]);

  async function cargarContextoDeportista(depId: number) {
    try {
      const [adaps, enProg] = await Promise.all([
        rutinaService.listarPorDeportista(depId),
        entrenamientoService.listarEnProgreso(depId),
      ]);
      setAdaptaciones(adaps);
      setSesionesEnProgreso(enProg);
      setSesionActiva(null);
      if (adaps.length > 0) {
        setSelectedAdaptacionId(adaps[0].id);
        precargarDesdeAdaptacion(adaps[0]);
      } else {
        setSelectedAdaptacionId(0);
        setFilas(
          ejercicios[0]
            ? [
                {
                  completado: true,
                  ejercicioId: ejercicios[0].id,
                  ejercicioNombre: ejercicios[0].nombre,
                  seriesRealizadas: 3,
                  repeticionesRealizadas: 10,
                  cargaObjetivoPlanificada: null,
                  cargaUtilizada: 20,
                  unidadCarga: 'kg',
                  molestias: '',
                },
              ]
            : [],
        );
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cargar datos de sesión.', true);
    }
  }

  function precargarDesdeAdaptacion(adapt: AdaptacionIndividual) {
    setFilas(
      adapt.ejercicios.map((e) => ({
        completado: true,
        ejercicioId: e.ejercicioId,
        ejercicioNombre: e.ejercicioNombre,
        seriesRealizadas: e.series,
        repeticionesRealizadas: e.repeticiones,
        cargaObjetivoPlanificada: e.cargaObjetivo,
        cargaUtilizada: e.cargaObjetivo,
        unidadCarga: e.unidadCarga,
        molestias: '',
      })),
    );
  }

  async function handleIniciarSesion() {
    if (!deportistaId) return;
    try {
      const adapt = adaptaciones.find((a) => a.id === selectedAdaptacionId);
      const iniciada = await entrenamientoService.iniciar({
        deportistaId,
        rutinaId: adapt?.rutinaBaseId,
        observaciones,
      });
      setSesionActiva(iniciada);
      setSesionesEnProgreso((prev) => [iniciada, ...prev]);
      notify(
        'Entrenamiento iniciado (EN_PROGRESO). Todavía no figura en el historial hasta finalizarlo (R14).',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al iniciar sesión.', true);
    }
  }

  async function handleFinalizarOGuardar() {
    const marcados = filas.filter((f) => f.completado);
    if (marcados.length === 0) {
      notify('Marcá al menos un ejercicio completado para guardar el entrenamiento (R12).', true);
      return;
    }

    const registros = marcados.map((f) => ({
      ejercicioId: f.ejercicioId,
      seriesRealizadas: Number(f.seriesRealizadas),
      repeticionesRealizadas: Number(f.repeticionesRealizadas),
      cargaUtilizada: Number(f.cargaUtilizada),
      unidadCarga: f.unidadCarga,
      cargaObjetivoPlanificada: f.cargaObjetivoPlanificada,
      molestias: f.molestias,
    }));

    try {
      if (sesionActiva) {
        await entrenamientoService.finalizar(sesionActiva.id, { observaciones, registros });
      } else {
        const adapt = adaptaciones.find((a) => a.id === selectedAdaptacionId);
        await entrenamientoService.registrar({
          deportistaId,
          rutinaId: adapt?.rutinaBaseId,
          fecha: new Date().toISOString(),
          observaciones,
          registros,
        });
      }
      setObservaciones('');
      setSesionActiva(null);
      await cargarContextoDeportista(deportistaId);
      await onSaved(deportistaId);
      notify('Entrenamiento guardado como REALIZADO e incorporado al historial (R7, R12, R14).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar entrenamiento.', true);
    }
  }

  function agregarEjercicioExtra() {
    if (ejercicios.length === 0) return;
    const ej = ejercicios[0];
    setFilas((prev) => [
      ...prev,
      {
        completado: true,
        ejercicioId: ej.id,
        ejercicioNombre: ej.nombre,
        seriesRealizadas: 3,
        repeticionesRealizadas: 10,
        cargaObjetivoPlanificada: null,
        cargaUtilizada: 20,
        unidadCarga: 'kg',
        molestias: '',
      },
    ]);
  }

  return (
    <div className="card">
      <h3>Registro de Sesión de Entrenamiento en Vivo (R7, R11, R12, R14, R18)</h3>

      <div className="grid" style={{ marginBottom: 12 }}>
        <div>
          <label>Deportista activo</label>
          <select
            value={deportistaId}
            onChange={(e) => setDeportistaId(Number(e.target.value))}
          >
            {alumnosActivos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre} ({a.objetivo})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Rutina asignada (precarga ejercicios y carga objetivo)</label>
          <select
            value={selectedAdaptacionId}
            onChange={(e) => {
              const id = Number(e.target.value);
              setSelectedAdaptacionId(id);
              const found = adaptaciones.find((a) => a.id === id);
              if (found) precargarDesdeAdaptacion(found);
            }}
          >
            {adaptaciones.length === 0 && <option value={0}>Sesión libre (sin rutina asignada)</option>}
            {adaptaciones.map((a) => (
              <option key={a.id} value={a.id}>
                {a.rutinaNombre} {a.notas ? `— ${a.notas}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {sesionesEnProgreso.length > 0 && !sesionActiva && (
        <div className="alert ok" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            Hay {sesionesEnProgreso.length} sesión(es) iniciada(s) en progreso para este deportista.
          </span>
          <button
            type="button"
            className="secondary"
            onClick={() => setSesionActiva(sesionesEnProgreso[0])}
          >
            Reanudar sesión #{sesionesEnProgreso[0].id}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {!sesionActiva ? (
          <button type="button" onClick={handleIniciarSesion}>
            ▶ Iniciar entrenamiento del día (EN_PROGRESO)
          </button>
        ) : (
          <span className="badge" style={{ padding: '6px 12px', fontSize: 13 }}>
            Sesión #{sesionActiva.id} EN PROGRESO — {new Date(sesionActiva.fecha).toLocaleTimeString()}
          </span>
        )}
        <button type="button" className="secondary" onClick={agregarEjercicioExtra}>
          + Agregar ejercicio extra
        </button>
      </div>

      {filas.map((f, idx) => (
        <div key={idx} className="row-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <input
                type="checkbox"
                style={{ width: 'auto', margin: 0 }}
                checked={f.completado}
                onChange={(e) =>
                  setFilas((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, completado: e.target.checked } : x)),
                  )
                }
              />
              <span>Completado</span>
            </label>

            <select
              style={{ marginBottom: 0, flex: 1 }}
              value={f.ejercicioId}
              onChange={(e) => {
                const newId = Number(e.target.value);
                const ej = ejercicios.find((x) => x.id === newId);
                setFilas((prev) =>
                  prev.map((x, i) =>
                    i === idx
                      ? { ...x, ejercicioId: newId, ejercicioNombre: ej?.nombre ?? x.ejercicioNombre }
                      : x,
                  ),
                );
              }}
            >
              {ejercicios.map((ej) => (
                <option key={ej.id} value={ej.id}>
                  {ej.nombre}
                </option>
              ))}
            </select>

            {f.cargaObjetivoPlanificada !== null && (
              <span className="badge">
                Planificado: {f.cargaObjetivoPlanificada} {f.unidadCarga}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 90 }}>
              <label>Series reales</label>
              <input
                type="number"
                min={1}
                value={f.seriesRealizadas}
                onChange={(e) =>
                  setFilas((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, seriesRealizadas: Number(e.target.value) } : x,
                    ),
                  )
                }
              />
            </div>
            <div style={{ flex: 1, minWidth: 90 }}>
              <label>Reps reales</label>
              <input
                type="number"
                min={1}
                value={f.repeticionesRealizadas}
                onChange={(e) =>
                  setFilas((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, repeticionesRealizadas: Number(e.target.value) } : x,
                    ),
                  )
                }
              />
            </div>
            <div style={{ flex: 1, minWidth: 110 }}>
              <label>Carga real ({f.unidadCarga})</label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={f.cargaUtilizada}
                onChange={(e) =>
                  setFilas((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, cargaUtilizada: Number(e.target.value) } : x,
                    ),
                  )
                }
              />
            </div>
            <div style={{ flex: 2, minWidth: 180 }}>
              <label>Molestias / dolores reportados</label>
              <input
                value={f.molestias}
                onChange={(e) =>
                  setFilas((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, molestias: e.target.value } : x)),
                  )
                }
                placeholder="Ej. leve molestia lumbar"
              />
            </div>
          </div>
        </div>
      ))}

      <label>Observaciones generales de la sesión</label>
      <input
        value={observaciones}
        onChange={(e) => setObservaciones(e.target.value)}
        placeholder="Ej. Buena técnica y progresión de carga"
      />

      <button type="button" onClick={handleFinalizarOGuardar}>
        {sesionActiva
          ? '✔ Finalizar sesión y guardar en historial'
          : '✔ Registrar entrenamiento realizado'}
      </button>
    </div>
  );
}
