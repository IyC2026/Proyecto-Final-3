import type { FormEventHandler } from 'react';
import type { Ejercicio, EjercicioPlanificadoInput } from '../../../types/domain';
import { DIAS_SUGERIDOS, normalizarDia } from './rutinaForm.utils';

export interface AdaptacionFormProps {
  ejercicios: Ejercicio[];
  filas: EjercicioPlanificadoInput[];
  notas: string;
  onNotasChange: (notas: string) => void;
  onAgregarEjercicio: () => void;
  onActualizarFila: (index: number, patch: Partial<EjercicioPlanificadoInput>) => void;
  onQuitarEjercicio: (index: number) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancelar: () => void;
}

export function AdaptacionForm({
  ejercicios,
  filas,
  notas,
  onNotasChange,
  onAgregarEjercicio,
  onActualizarFila,
  onQuitarEjercicio,
  onSubmit,
  onCancelar,
}: AdaptacionFormProps) {
  return (
    <form
      onSubmit={onSubmit}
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
        <button type="button" className="secondary" onClick={onAgregarEjercicio}>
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
          {filas.map((item, index) => (
            <tr key={index}>
              <td>
                <select
                  style={{ marginBottom: 0 }}
                  value={normalizarDia(item.dia)}
                  onChange={(e) => onActualizarFila(index, { dia: e.target.value })}
                >
                  {DIAS_SUGERIDOS.map((dia) => (
                    <option key={dia} value={dia}>
                      {dia}
                    </option>
                  ))}
                </select>
              </td>
              <td style={{ verticalAlign: 'middle' }}>#{item.orden}</td>
              <td>
                <select
                  style={{ marginBottom: 6 }}
                  value={item.ejercicioId}
                  onChange={(e) => onActualizarFila(index, { ejercicioId: Number(e.target.value) })}
                >
                  {ejercicios.map((ejercicio) => (
                    <option key={ejercicio.id} value={ejercicio.id}>
                      {ejercicio.nombre} ({ejercicio.grupoMuscular})
                    </option>
                  ))}
                </select>
                <input
                  style={{ marginBottom: 0, fontSize: 12 }}
                  value={item.nota || ''}
                  onChange={(e) => onActualizarFila(index, { nota: e.target.value })}
                  placeholder="Nota para este ejercicio (ej. pausa 2 seg / bajar peso)"
                />
              </td>
              <td>
                <input
                  type="number"
                  min={1}
                  style={{ marginBottom: 0 }}
                  value={item.series}
                  onChange={(e) => onActualizarFila(index, { series: Number(e.target.value) })}
                />
              </td>
              <td>
                <input
                  type="number"
                  min={1}
                  style={{ marginBottom: 0 }}
                  value={item.repeticiones}
                  onChange={(e) =>
                    onActualizarFila(index, { repeticiones: Number(e.target.value) })
                  }
                />
              </td>
              <td style={{ verticalAlign: 'middle' }}>
                {filas.length > 1 && (
                  <button
                    type="button"
                    className="danger"
                    title="Quitar ejercicio"
                    onClick={() => onQuitarEjercicio(index)}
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
          value={notas}
          onChange={(e) => onNotasChange(e.target.value)}
          placeholder="Ej. Progresión de cargas semana 2"
        />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit">Guardar adaptación</button>
        <button type="button" className="secondary" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
