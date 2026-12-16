import type { RegistroEjercicioInput } from '../../../types/domain';

interface Props {
  observaciones: string;
  registros: RegistroEjercicioInput[];
  onObservacionesChange: (observaciones: string) => void;
  onRegistroChange: (index: number, patch: Partial<RegistroEjercicioInput>) => void;
  onGuardar: () => void;
  onCancelar: () => void;
}

export function CorreccionSesionForm({
  observaciones,
  registros,
  onObservacionesChange,
  onRegistroChange,
  onGuardar,
  onCancelar,
}: Props) {
  return (
    <div style={{ marginTop: 10 }}>
      <label>Observaciones</label>
      <input value={observaciones} onChange={(e) => onObservacionesChange(e.target.value)} />
      {registros.map((registro, index) => (
        <div
          key={index}
          className="row-box"
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
            <input
              type="checkbox"
              style={{ width: 'auto', margin: 0 }}
              checked={registro.completado ?? true}
              onChange={(e) => onRegistroChange(index, { completado: e.target.checked })}
            />
            Realizado
          </label>
          <div style={{ flex: 1, minWidth: 90 }}>
            <label>Series</label>
            <input
              type="number"
              min={1}
              value={registro.seriesRealizadas}
              onChange={(e) =>
                onRegistroChange(index, { seriesRealizadas: Number(e.target.value) })
              }
            />
          </div>
          <div style={{ flex: 1, minWidth: 90 }}>
            <label>Reps</label>
            <input
              type="number"
              min={1}
              value={registro.repeticionesRealizadas}
              onChange={(e) =>
                onRegistroChange(index, { repeticionesRealizadas: Number(e.target.value) })
              }
            />
          </div>
          <div style={{ flex: 1, minWidth: 100 }}>
            <label>Carga ({registro.unidadCarga})</label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={registro.cargaUtilizada}
              onChange={(e) => onRegistroChange(index, { cargaUtilizada: Number(e.target.value) })}
            />
          </div>
          <div style={{ flex: 2, minWidth: 150 }}>
            <label>Molestias</label>
            <input
              value={registro.molestias || ''}
              onChange={(e) => onRegistroChange(index, { molestias: e.target.value })}
            />
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={onGuardar}>
          Guardar corrección
        </button>
        <button type="button" className="secondary" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
