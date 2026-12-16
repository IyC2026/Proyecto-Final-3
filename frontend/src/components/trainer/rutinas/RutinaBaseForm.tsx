import type { FormEventHandler } from 'react';
import type { Ejercicio, EjercicioPlanificadoInput } from '../../../types/domain';
import { DIAS_SUGERIDOS, normalizarDia } from './rutinaForm.utils';

interface Props {
  editingRutinaId: number | null;
  nombre: string;
  descripcion: string;
  filas: EjercicioPlanificadoInput[];
  ejercicios: Ejercicio[];
  onNombreChange: (nombre: string) => void;
  onDescripcionChange: (descripcion: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onAgregarFila: () => void;
  onActualizarFila: (index: number, patch: Partial<EjercicioPlanificadoInput>) => void;
  onQuitarFila: (index: number) => void;
  onCancelar: () => void;
}

export function RutinaBaseForm({
  editingRutinaId,
  nombre,
  descripcion,
  filas,
  ejercicios,
  onNombreChange,
  onDescripcionChange,
  onSubmit,
  onAgregarFila,
  onActualizarFila,
  onQuitarFila,
  onCancelar,
}: Props) {
  return (
    <div className="card">
      <h3>{editingRutinaId ? 'Editar Rutina Base' : 'Crear Rutina Base'}</h3>
      <form onSubmit={onSubmit}>
        <label>Nombre de la rutina</label>
        <input value={nombre} onChange={(e) => onNombreChange(e.target.value)} required />
        <label>Descripción</label>
        <input value={descripcion} onChange={(e) => onDescripcionChange(e.target.value)} />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
          }}
        >
          <strong style={{ fontSize: 13 }}>Ejercicios por día</strong>
          <button type="button" className="secondary" onClick={onAgregarFila}>
            + Agregar ejercicio
          </button>
        </div>

        <div className="routine-exercise-grid">
          {filas.map((fila, index) => (
            <div key={index} className="row-box">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <select
                  style={{ marginBottom: 0, width: 95 }}
                  value={normalizarDia(fila.dia)}
                  onChange={(e) => onActualizarFila(index, { dia: e.target.value })}
                >
                  {DIAS_SUGERIDOS.map((dia) => (
                    <option key={dia} value={dia}>
                      {dia}
                    </option>
                  ))}
                </select>
                <span className="badge">#{fila.orden}</span>
                <select
                  style={{ marginBottom: 0, flex: 1 }}
                  value={fila.ejercicioId}
                  onChange={(e) => onActualizarFila(index, { ejercicioId: Number(e.target.value) })}
                >
                  {ejercicios.map((ejercicio) => (
                    <option key={ejercicio.id} value={ejercicio.id}>
                      {ejercicio.nombre} ({ejercicio.grupoMuscular})
                    </option>
                  ))}
                </select>
                {filas.length > 1 && (
                  <button type="button" className="danger" onClick={() => onQuitarFila(index)}>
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
                    value={fila.series}
                    onChange={(e) => onActualizarFila(index, { series: Number(e.target.value) })}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Reps</label>
                  <input
                    type="number"
                    min={1}
                    value={fila.repeticiones}
                    onChange={(e) =>
                      onActualizarFila(index, { repeticiones: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit">{editingRutinaId ? 'Guardar cambios' : 'Crear rutina base'}</button>
          {editingRutinaId && (
            <button type="button" className="secondary" onClick={onCancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
