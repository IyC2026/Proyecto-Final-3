import { EjercicioPlanificado, UnidadCarga } from '../types/domain';

export interface SessionRowState {
  completado: boolean;
  cargaUtilizada: number;
  unidadCarga: UnidadCarga;
  molestias: string;
}

interface Props {
  ejercicios: EjercicioPlanificado[];
  getSessionRow?: (ej: EjercicioPlanificado) => SessionRowState | undefined;
  onUpdateSessionRow?: (ej: EjercicioPlanificado, patch: Partial<SessionRowState>) => void;
}

/**
 * Muestra los ejercicios de una rutina agrupados por Día en la columna izquierda,
 * donde cada fila representa un ejercicio con todos sus datos.
 * En modo sesión permite registrar directamente la carga utilizada, molestias y si fue realizado.
 */
export function RutinaTablaPorDias({ ejercicios, getSessionRow, onUpdateSessionRow }: Props) {
  const modoSesion = Boolean(getSessionRow && onUpdateSessionRow);
  const grupos = new Map<string, Array<{ ej: EjercicioPlanificado; flatIdx: number }>>();

  ejercicios.forEach((ej, flatIdx) => {
    const dia = ej.dia || 'Día 1';
    const actual = grupos.get(dia) ?? [];
    actual.push({ ej, flatIdx });
    grupos.set(dia, actual);
  });

  return (
    <table>
      <thead>
        <tr>
          <th style={{ width: '11%' }}>Día</th>
          <th style={{ width: '7%' }}>Orden</th>
          <th>Ejercicio</th>
          <th style={{ width: '8%' }}>Series</th>
          <th style={{ width: '8%' }}>Reps</th>
          {modoSesion && <th style={{ width: '21%' }}>Carga realizada</th>}
          {modoSesion && <th style={{ width: '20%' }}>Molestias</th>}
          {modoSesion && <th style={{ width: '9%', textAlign: 'center' }}>Realizado</th>}
        </tr>
      </thead>
      <tbody>
        {[...grupos.entries()].map(([dia, lista]) =>
          lista.map(({ ej, flatIdx }, idx) => {
            const rowState = getSessionRow?.(ej);
            return (
              <tr key={`${dia}-${ej.orden}-${ej.ejercicioId}-${flatIdx}`}>
                {idx === 0 && (
                  <td
                    rowSpan={lista.length}
                    style={{
                      fontWeight: 700,
                      background: '#f8fafc',
                      borderRight: '1px solid #e2e8f0',
                      verticalAlign: 'middle',
                    }}
                  >
                    <span className="badge">{/^\d+$/.test(dia) ? `Día ${dia}` : dia}</span>
                  </td>
                )}
                <td style={{ verticalAlign: 'middle' }}>#{ej.orden}</td>
                <td>
                  <strong>{ej.ejercicioNombre}</strong>
                  {ej.nota && (
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                      Nota: {ej.nota}
                    </div>
                  )}
                </td>
                <td style={{ verticalAlign: 'middle' }}>{ej.series}</td>
                <td style={{ verticalAlign: 'middle' }}>{ej.repeticiones}</td>
                {modoSesion && rowState && onUpdateSessionRow && (
                  <>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          style={{ marginBottom: 0, flex: 1 }}
                          value={rowState.cargaUtilizada}
                          onChange={(e) =>
                            onUpdateSessionRow(ej, { cargaUtilizada: Number(e.target.value) })
                          }
                        />
                        <select
                          style={{ marginBottom: 0, width: 78 }}
                          value={rowState.unidadCarga}
                          onChange={(e) =>
                            onUpdateSessionRow(ej, {
                              unidadCarga: e.target.value as UnidadCarga,
                            })
                          }
                        >
                          <option value="kg">kg</option>
                          <option value="lb">lb</option>
                          <option value="corporal">corporal</option>
                        </select>
                      </div>
                    </td>
                    <td>
                      <input
                        style={{ marginBottom: 0, fontSize: 12 }}
                        value={rowState.molestias}
                        onChange={(e) => onUpdateSessionRow(ej, { molestias: e.target.value })}
                        placeholder="Opcional"
                      />
                    </td>
                    <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <input
                        type="checkbox"
                        style={{
                          width: 'auto',
                          margin: 0,
                          cursor: 'pointer',
                          transform: 'scale(1.2)',
                        }}
                        checked={rowState.completado}
                        onChange={(e) =>
                          onUpdateSessionRow(ej, { completado: e.target.checked })
                        }
                      />
                    </td>
                  </>
                )}
              </tr>
            );
          }),
        )}
      </tbody>
    </table>
  );
}
