import { EvolucionRutina } from '../types/domain';
import { obtenerSemanaLunesADomingo } from '../utils/historialGrouping';
import { CalendarioSesiones } from './CalendarioSesiones';

interface Props {
  evolucion: EvolucionRutina | null;
}

export function EvolutionPanel({ evolucion }: Props) {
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
  const maxSemanal = Math.max(...semanasOrdenadas.map((s) => s.totalSemana), 1);

  const maxVolumenPorCategoriaSemanal = Math.max(
    ...semanasOrdenadas.flatMap((s) =>
      volumenes.map((v) => s.porCategoria.get(v.categoria) ?? 0),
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
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: '#334155' }}>
          Volumen movido por categoría de la rutina por semana (series × reps × carga)
        </div>
        {semanasOrdenadas.length === 0 ? (
          <div className="bar-chart">
            {volumenes.map((v) => (
              <div key={v.categoria} className="bar-item" style={{ minWidth: 96 }}>
                <div className="bar-value">0 kg</div>
                <div className="bar-track" style={{ width: 42 }}>
                  <div className="bar-fill" style={{ height: '2%' }} />
                </div>
                <div className="bar-label">
                  <strong>{v.categoria}</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              gap: 14,
              overflowX: 'auto',
              paddingBottom: 4,
              alignItems: 'stretch',
            }}
          >
            {semanasOrdenadas.map((sem, idx) => (
              <div
                key={sem.key}
                style={{
                  flex: '1 1 260px',
                  minWidth: 240,
                  border: '1px solid rgba(148, 163, 184, 0.22)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  background: 'rgba(15, 23, 42, 0.25)',
                }}
              >
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>Semana {idx + 1}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{sem.titulo}</div>
                </div>
                <div className="bar-chart">
                  {volumenes.map((v) => {
                    const vol = sem.porCategoria.get(v.categoria) ?? 0;
                    const pct =
                      vol > 0
                        ? Math.max(8, Math.round((vol / maxVolumenPorCategoriaSemanal) * 100))
                        : 2;
                    return (
                      <div key={v.categoria} className="bar-item" style={{ minWidth: 72 }}>
                        <div className="bar-value" style={{ fontSize: 11 }}>
                          {vol.toLocaleString()} kg
                        </div>
                        <div className="bar-track" style={{ width: 34 }}>
                          <div className="bar-fill" style={{ height: `${pct}%` }} />
                        </div>
                        <div className="bar-label" style={{ fontSize: 11 }}>
                          <strong>{v.categoria}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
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
          <div className="chart-box">
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: '#334155' }}>
              Volumen semanal total movido en la rutina
            </div>
            <div className="bar-chart">
              {semanasOrdenadas.map((s, idx) => {
                const pct =
                  s.totalSemana > 0
                    ? Math.max(8, Math.round((s.totalSemana / maxSemanal) * 100))
                    : 2;
                return (
                  <div key={s.key} className="bar-item" style={{ minWidth: 110 }}>
                    <div className="bar-value">{s.totalSemana.toLocaleString()} kg</div>
                    <div className="bar-track" style={{ width: 42 }}>
                      <div className="bar-fill" style={{ height: `${pct}%` }} />
                    </div>
                    <div className="bar-label">
                      <strong>Sem {idx + 1}</strong>
                      <br />
                      <span>{s.titulo}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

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
