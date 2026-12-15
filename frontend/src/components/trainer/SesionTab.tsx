import { useEffect, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  Rutina,
  UnidadCarga,
} from '../../types/domain';
import { RutinaTablaPorDias } from '../RutinaTablaPorDias';
import { HistorialRegistrosPorDia } from '../HistorialRegistrosPorDia';
import { AgrupacionHistorial, agruparHistorial } from '../../utils/historialGrouping';

interface Props {
  deportistas: Deportista[];
  ejercicios: Ejercicio[];
  onSaved: (deportistaId: number) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

interface FilaRegistro {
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

export function SesionTab({ deportistas, ejercicios, onSaved, notify }: Props) {
  const deportistasActivos = deportistas.filter((a) => a.activo);
  const [deportistaId, setDeportistaId] = useState<number>(deportistasActivos[0]?.id ?? 0);
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [selectedAdaptacionId, setSelectedAdaptacionId] = useState<number>(0);
  const [diaFiltro, setDiaFiltro] = useState<string>('TODOS');
  const [sesionesEnProgreso, setSesionesEnProgreso] = useState<EntrenamientoRealizado[]>([]);
  const [sesionActiva, setSesionActiva] = useState<EntrenamientoRealizado | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const [filas, setFilas] = useState<FilaRegistro[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);
  const [agrupacionHist, setAgrupacionHist] = useState<AgrupacionHistorial>('semana');

  useEffect(() => {
    if (!deportistaId && deportistasActivos.length > 0) {
      setDeportistaId(deportistasActivos[0].id);
    }
  }, [deportistasActivos, deportistaId]);

  useEffect(() => {
    if (!deportistaId) return;
    cargarContextoDeportista(deportistaId);
  }, [deportistaId]);

  async function cargarContextoDeportista(depId: number) {
    try {
      const [adaps, enProg, hist] = await Promise.all([
        rutinaService.listarPorDeportista(depId),
        entrenamientoService.listarEnProgreso(depId),
        entrenamientoService.historial(depId),
      ]);
      setAdaptaciones(adaps);
      setSesionesEnProgreso(enProg);
      setHistorial(hist);
      setSesionActiva(null);
      if (adaps.length > 0) {
        setSelectedAdaptacionId(adaps[0].id);
        setDiaFiltro('TODOS');
        precargarDesdeAdaptacion(adaps[0], 'TODOS');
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
                  cargaUtilizada: 0,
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

  function precargarDesdeAdaptacion(adapt: AdaptacionIndividual, dia = 'TODOS') {
    const filtrados =
      dia === 'TODOS'
        ? adapt.ejercicios
        : adapt.ejercicios.filter((e) => (e.dia || 'Día 1') === dia);
    setFilas(
      filtrados.map((e) => ({
        completado: false,
        dia: e.dia || 'Día 1',
        orden: e.orden,
        notaPlanificada: e.nota || '',
        ejercicioId: e.ejercicioId,
        ejercicioNombre: e.ejercicioNombre,
        seriesRealizadas: e.series,
        repeticionesRealizadas: e.repeticiones,
        cargaObjetivoPlanificada: null,
        cargaUtilizada: 0,
        unidadCarga: 'kg',
        molestias: '',
      })),
    );
  }

  async function handleFinalizarOGuardar() {
    const filasRealizadas = filas.filter((f) => f.completado);
    if (filasRealizadas.length === 0) {
      notify('Marcá al menos un ejercicio como realizado para guardar la sesión.', true);
      return;
    }

    const registros = filasRealizadas.map((f) => ({
      ejercicioId: f.ejercicioId,
      dia: f.dia === undefined ? 'Extra' : f.dia,
      orden: f.orden ?? 999,
      seriesRealizadas: Number(f.seriesRealizadas),
      repeticionesRealizadas: Number(f.repeticionesRealizadas),
      cargaUtilizada: Number(f.cargaUtilizada),
      unidadCarga: f.unidadCarga,
      cargaObjetivoPlanificada: f.cargaObjetivoPlanificada,
      completado: f.completado,
      esExtra: f.dia === undefined,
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
          estado: 'REALIZADO',
          observaciones,
          registros,
        });
      }
      setObservaciones('');
      setSesionActiva(null);
      await cargarContextoDeportista(deportistaId);
      await onSaved(deportistaId);
      notify('Sesión registrada e incorporada al historial y evolución (R7, R12, R14).');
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
        cargaUtilizada: 0,
        unidadCarga: 'kg',
        molestias: '',
      },
    ]);
  }

  return (
    <>
      <div className="card">
        <h3>Registro de Sesión de Entrenamiento en Vivo (R7, R11, R12, R14, R18)</h3>

      <div style={{ maxWidth: 400, marginBottom: 14 }}>
        <label>Deportista activo</label>
        <select
          value={deportistaId}
          onChange={(e) => setDeportistaId(Number(e.target.value))}
        >
          {deportistasActivos.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nombre} ({a.objetivo})
            </option>
          ))}
        </select>
      </div>

      {adaptaciones.length === 0 ? (
        <div className="row-box" style={{ marginBottom: 16, color: '#64748b' }}>
          Este deportista no tiene rutina asignada actualmente. Podés registrar una sesión libre abajo.
        </div>
      ) : (
        (() => {
          const a = adaptaciones[0];
          const diasDeRutina = [...new Set(a.ejercicios.map((e) => e.dia || 'Día 1'))];
          return (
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
                  <strong>Rutina asignada: {a.rutinaNombre}</strong>
                  {a.notas && (
                    <div style={{ fontSize: 13, color: '#475569' }}>
                      Notas generales: {a.notas}
                    </div>
                  )}
                </div>

                {diasDeRutina.length > 1 && (
                  <select
                    style={{ marginBottom: 0, width: 150 }}
                    value={diaFiltro}
                    onChange={(e) => {
                      const d = e.target.value;
                      setDiaFiltro(d);
                      precargarDesdeAdaptacion(a, d);
                    }}
                  >
                    <option value="TODOS">Todos los días</option>
                    {diasDeRutina.map((d) => (
                      <option key={d} value={d}>
                        Solo {d}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <RutinaTablaPorDias
                ejercicios={a.ejercicios}
                getSessionRow={(ej) => {
                  const match = filas.find(
                    (f) =>
                      f.cargaObjetivoPlanificada === null &&
                      f.dia !== undefined &&
                      f.ejercicioId === ej.ejercicioId &&
                      (f.dia || 'Día 1') === (ej.dia || 'Día 1') &&
                      f.orden === ej.orden,
                  );
                  if (!match) return undefined;
                  return {
                    completado: match.completado,
                    cargaUtilizada: match.cargaUtilizada,
                    unidadCarga: match.unidadCarga,
                    molestias: match.molestias,
                  };
                }}
                onUpdateSessionRow={(ej, patch) => {
                  setFilas((prev) =>
                    prev.map((f) =>
                      f.dia !== undefined &&
                      f.ejercicioId === ej.ejercicioId &&
                      (f.dia || 'Día 1') === (ej.dia || 'Día 1') &&
                      f.orden === ej.orden
                        ? { ...f, ...patch }
                        : f,
                    ),
                  );
                }}
              />
            </div>
          );
        })()
      )}

      {sesionesEnProgreso.length > 0 && !sesionActiva && (
        <div className="alert ok" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            Hay {sesionesEnProgreso.length} sesión(es) pendiente(s) sin marcar como terminada para este deportista.
          </span>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setSesionActiva(sesionesEnProgreso[0]);
              setObservaciones(sesionesEnProgreso[0].observaciones || '');
            }}
          >
            Continuar sesión #{sesionesEnProgreso[0].id}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {sesionActiva && (
          <span className="badge" style={{ padding: '6px 12px', fontSize: 13 }}>
            Continuando sesión #{sesionActiva.id}
          </span>
        )}
        <button type="button" className="secondary" onClick={agregarEjercicioExtra}>
          + Agregar ejercicio extra
        </button>
      </div>

      {filas.map((f, idx) =>
        f.dia !== undefined ? null : (
          <div key={idx} className="row-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className="badge">Ejercicio extra</span>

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

              <button
                type="button"
                className="danger"
                title="Quitar ejercicio extra"
                onClick={() => setFilas((prev) => prev.filter((_, i) => i !== idx))}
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
        ),
      )}

      <label>Observaciones generales de la sesión</label>
      <input
        value={observaciones}
        onChange={(e) => setObservaciones(e.target.value)}
        placeholder="Ej. Buena técnica y progresión de carga"
      />

      <button type="button" onClick={handleFinalizarOGuardar}>
        ✔ Registrar sesión
      </button>
    </div>

    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <h3 style={{ margin: 0 }}>Historial de Sesiones Registradas ({historial.length})</h3>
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
        <p style={{ color: '#64748b' }}>Todavía no hay sesiones registradas para este deportista.</p>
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
                style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 12 }}
              >
                <div>
                  <strong>{new Date(h.fecha).toLocaleDateString()}</strong>{' '}
                  <small style={{ color: '#64748b' }}>
                    ({new Date(h.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                  </small>{' '}
                  — {h.rutinaNombre || 'Sesión libre'}
                </div>
                {h.observaciones && (
                  <p style={{ margin: '4px 0', color: '#475569', fontSize: 13 }}>{h.observaciones}</p>
                )}
                <HistorialRegistrosPorDia registros={h.registros} />
              </div>
            ))}
          </div>
        ))
      )}
    </div>
    </>
  );
}
