import React from 'react';
import type { RegistroEjercicio } from '../types/domain';

interface Props {
  registros: RegistroEjercicio[];
}

function compararDias(a: string, b: string): number {
  const esExtraA = a.trim().toLowerCase() === 'extra';
  const esExtraB = b.trim().toLowerCase() === 'extra';
  if (esExtraA !== esExtraB) return esExtraA ? 1 : -1;
  return a.localeCompare(b, 'es', { numeric: true });
}

export const HistorialRegistrosPorDia: React.FC<Props> = ({ registros }) => {
  const realizados = registros.filter((r) => r.completado);
  if (!realizados.length) {
    return (
      <p className="muted" style={{ margin: '0.35rem 0 0', fontSize: '0.9em' }}>
        Sin ejercicios realizados registrados.
      </p>
    );
  }

  const mapa = new Map<string, RegistroEjercicio[]>();
  for (const reg of realizados) {
    const dia = reg.esExtra ? 'Extra' : reg.dia?.trim() || 'Día 1';
    const list = mapa.get(dia) || [];
    list.push(reg);
    mapa.set(dia, list);
  }

  const grupos = Array.from(mapa.entries())
    .sort(([a], [b]) => compararDias(a, b))
    .map(([dia, items]) => ({
      dia,
      items: [...items].sort((a, b) => (a.orden ?? 1) - (b.orden ?? 1)),
    }));

  return (
    <div style={{ overflowX: 'auto', marginTop: '0.5rem' }}>
      <table>
        <thead>
          <tr>
            <th>Día</th>
            <th>Orden</th>
            <th>Ejercicio</th>
            <th>Series x Reps</th>
            <th>Carga Real</th>
            <th>Estado / Molestias</th>
          </tr>
        </thead>
        <tbody>
          {grupos.map((grupo) =>
            grupo.items.map((reg, idx) => (
              <tr key={`${grupo.dia}-${reg.ejercicioId}-${reg.orden}-${idx}`}>
                {idx === 0 && (
                  <td
                    rowSpan={grupo.items.length}
                    style={{
                      fontWeight: 700,
                      verticalAlign: 'middle',
                      background: 'rgba(148, 163, 184, 0.06)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {grupo.dia}
                  </td>
                )}
                <td>
                  <span className="muted">#{reg.orden ?? idx + 1}</span>
                </td>
                <td>
                  <strong>{reg.ejercicioNombre}</strong>
                  {reg.esExtra && (
                    <span className="badge info" style={{ marginLeft: '0.4rem' }}>
                      Extra
                    </span>
                  )}
                </td>
                <td>
                  {reg.seriesRealizadas}x{reg.repeticionesRealizadas}
                </td>
                <td>
                  <strong>
                    {reg.cargaUtilizada} {reg.unidadCarga}
                  </strong>
                  {reg.cargaObjetivoPlanificada != null && (
                    <span className="muted" style={{ marginLeft: '0.35rem', fontSize: '0.85em' }}>
                      (Plan: {reg.cargaObjetivoPlanificada} {reg.unidadCarga})
                    </span>
                  )}
                </td>
                <td>
                  {reg.completado ? (
                    <span style={{ color: '#22c55e', fontWeight: 600 }}>✓ Realizado</span>
                  ) : (
                    <span className="error-text">✗ No realizado</span>
                  )}
                  {reg.molestias && (
                    <div
                      className="error-text"
                      style={{ fontSize: '0.85em', marginTop: '0.15rem' }}
                    >
                      Molestia: {reg.molestias}
                    </div>
                  )}
                </td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  );
};
