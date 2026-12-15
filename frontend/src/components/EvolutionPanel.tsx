import { useState } from 'react';
import { EvolucionRutina } from '../types/domain';
import { obtenerSemanaLunesADomingo } from '../utils/historialGrouping';
import { CalendarioSesiones } from './CalendarioSesiones';

interface Props {
  evolucion: EvolucionRutina | null;
}

export function EvolutionPanel({ evolucion }: Props) {
  const [selectedWeekKey, setSelectedWeekKey] = useState('');

  if (!evolucion || !evolucion.rutinaVigente) {
    return (
      <p style={{ color: '#64748b' }}>
        Este deportista no tiene una rutina vigente asignada para mostrar métricas de progreso.
      </p>
    );
  }

  const categoriasPlan = evolucion.rutinaVigente.categorias;
  const volumenes = evolucion.volumenPorCategoria;

  const semanasMap = new Map<
    string,
    { titulo: string; porCategoria: Map<string, number>; totalSemana: number }
  >();

  for (const p of evolucion.seriesTemporales) {
    const sem = obtenerSemanaLunesADomingo(new Date(p.fecha));
    if (!semanasMap.has(sem.key)) {
      semanasMap.set(sem.key, {
        titulo: sem.titulo,
        porCategoria: new Map<string, number>(),
        totalSemana: 0,
      });
    }
    const bucket = semanasMap.get(sem.key)!;
    const prevCat = bucket.porCategoria.get(p.categoria) ?? 0;
    bucket.porCategoria.set(p.categoria, Math.round((prevCat + p.volumenTotal) * 100) / 100);
    bucket.totalSemana = Math.round((bucket.totalSemana + p.volumenTotal) * 100) / 100;
  }

  const semanasOrdenadas = [...semanasMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, val]) => ({ key, ...val }));
  const semanaSeleccionada =
    semanasOrdenadas.find((semana) => semana.key === selectedWeekKey) ??
    semanasOrdenadas[semanasOrdenadas.length - 1];
  const maxVolumenSemana = Math.max(
    ...volumenes.map((volumen) =>
      semanaSeleccionada?.porCategoria.get(volumen.categoria) ?? 0,
    ),
    1,
  );

  return (
    <div>
      <div
        className="row-box"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 14,
        }}
      >
        <div>
          <strong>Rutina vigente: {evolucion.rutinaVigente.nombre}</strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            Sesiones registradas en esta rutina: {evolucion.totalSesiones}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {categoriasPlan.map((c) => (
            <span key={c} className="badge">
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="chart-box">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 10,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
            Volumen movido por categoría (series × reps × carga)
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
            Semana
            <select
              style={{ width: 'auto', minWidth: 220, margin: 0 }}
              value={semanaSeleccionada?.key ?? ''}
              onChange={(event) => setSelectedWeekKey(event.target.value)}
              disabled={semanasOrdenadas.length === 0}
            >
              {semanasOrdenadas.length === 0 ? (
                <option value="">Sin semanas disponibles</option>
              ) : (
                [...semanasOrdenadas].reverse().map((semana) => (
                  <option key={semana.key} value={semana.key}>
                    {semana.titulo}
                  </option>
                ))
              )}
            </select>
          </label>
        </div>
        {!semanaSeleccionada ? (
          <p style={{ color: '#64748b', marginBottom: 0 }}>
            Todavía no hay semanas con sesiones para mostrar.
          </p>
        ) : (
          <div className="volume-category-chart">
            {volumenes.map((v) => {
              const vol = semanaSeleccionada.porCategoria.get(v.categoria) ?? 0;
              const pct = vol > 0 ? Math.round((vol / maxVolumenSemana) * 100) : 0;
              return (
                <div key={v.categoria} className="volume-category-item">
                  <div className="volume-category-heading">
                    <strong>{v.categoria}</strong>
                    <span>{vol.toLocaleString()} kg</span>
                  </div>
                  <div className="volume-category-track">
                    <div className="volume-category-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CalendarioSesiones puntos={evolucion.seriesTemporales} />

      <h4 style={{ marginBottom: 8 }}>Comparación semana por semana (Lun a Dom)</h4>
      {semanasOrdenadas.length === 0 ? (
        <p style={{ color: '#64748b', marginBottom: 0 }}>
          Todavía no hay sesiones semanales para comparar en esta rutina.
        </p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Semana (Lun a Dom)</th>
                {categoriasPlan.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th>Total semana</th>
              </tr>
            </thead>
            <tbody>
              {semanasOrdenadas.map((sem, idx) => {
                const prevSem = idx > 0 ? semanasOrdenadas[idx - 1] : null;
                const diffTotal = prevSem
                  ? Math.round((sem.totalSemana - prevSem.totalSemana) * 100) / 100
                  : null;
                return (
                  <tr key={sem.key}>
                    <td>
                      <strong>Semana {idx + 1}</strong>
                      <br />
                      <small style={{ color: '#64748b' }}>{sem.titulo}</small>
                    </td>
                    {categoriasPlan.map((cat) => {
                      const vol = sem.porCategoria.get(cat) ?? 0;
                      const prevVol = prevSem ? (prevSem.porCategoria.get(cat) ?? 0) : null;
                      const diff =
                        prevVol !== null ? Math.round((vol - prevVol) * 100) / 100 : null;
                      return (
                        <td key={cat}>
                          <strong>{vol.toLocaleString()} kg</strong>
                          {diff !== null && diff !== 0 && (
                            <div
                              style={{
                                fontSize: 11,
                                color: diff > 0 ? '#16a34a' : '#dc2626',
                                fontWeight: 600,
                              }}
                            >
                              {diff > 0 ? `+${diff.toLocaleString()}` : diff.toLocaleString()} kg
                            </div>
                          )}
                        </td>
                      );
                    })}
                    <td>
                      <strong>{sem.totalSemana.toLocaleString()} kg</strong>
                      {diffTotal !== null && diffTotal !== 0 && (
                        <div
                          style={{
                            fontSize: 11,
                            color: diffTotal > 0 ? '#16a34a' : '#dc2626',
                            fontWeight: 600,
                          }}
                        >
                          {diffTotal > 0
                            ? `+${diffTotal.toLocaleString()}`
                            : diffTotal.toLocaleString()}{' '}
                          kg vs sem. ant.
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
