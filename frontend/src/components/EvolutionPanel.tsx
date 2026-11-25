import { Ejercicio, PuntoEvolucion } from '../types/domain';

interface Props {
  ejercicios: Ejercicio[];
  selectedEjercicioId: number | '';
  onSelectEjercicio: (id: number | '') => void;
  puntos: PuntoEvolucion[];
}

export function EvolutionPanel({
  ejercicios,
  selectedEjercicioId,
  onSelectEjercicio,
  puntos,
}: Props) {
  const maxCarga = Math.max(...puntos.map((p) => p.cargaMaxima), 1);

  return (
    <div>
      <div style={{ maxWidth: 320, marginBottom: 12 }}>
        <label>Filtrar por ejercicio</label>
        <select
          value={selectedEjercicioId}
          onChange={(e) => onSelectEjercicio(e.target.value ? Number(e.target.value) : '')}
        >
          <option value="">Todos los ejercicios</option>
          {ejercicios.map((ej) => (
            <option key={ej.id} value={ej.id}>
              {ej.nombre} ({ej.grupoMuscular})
            </option>
          ))}
        </select>
      </div>

      {puntos.length === 0 ? (
        <p style={{ color: '#64748b' }}>No hay registros realizados para mostrar evolución.</p>
      ) : (
        <>
          <div className="chart-box">
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: '#334155' }}>
              Progresión de carga utilizada
            </div>
            <div className="bar-chart">
              {puntos.map((p, idx) => {
                const pct = Math.max(8, Math.round((p.cargaMaxima / maxCarga) * 100));
                return (
                  <div key={idx} className="bar-item">
                    <div className="bar-value">
                      {p.cargaMaxima} {p.unidadCarga}
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ height: `${pct}%` }} />
                    </div>
                    <div className="bar-label" title={p.ejercicioNombre}>
                      {new Date(p.fecha).toLocaleDateString()}
                      <br />
                      <span>{p.ejercicioNombre.slice(0, 12)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Ejercicio</th>
                <th>Series x Reps</th>
                <th>Carga Real</th>
                <th>Volumen Total</th>
              </tr>
            </thead>
            <tbody>
              {puntos.map((p, idx) => (
                <tr key={idx}>
                  <td>{new Date(p.fecha).toLocaleDateString()}</td>
                  <td>{p.ejercicioNombre}</td>
                  <td>
                    {p.seriesRealizadas} x {p.repeticionesRealizadas}
                  </td>
                  <td>
                    <strong>
                      {p.cargaMaxima} {p.unidadCarga}
                    </strong>
                  </td>
                  <td>{p.volumenTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
