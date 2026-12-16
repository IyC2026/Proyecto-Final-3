import type { FormEventHandler } from 'react';
import type { CategoriaEjercicio } from '../../../types/domain';

interface Props {
  categorias: CategoriaEjercicio[];
  verEliminadas: boolean;
  nuevaCategoria: string;
  onVerEliminadasChange: (verEliminadas: boolean) => void;
  onNuevaCategoriaChange: (nombre: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onEliminar: (categoria: CategoriaEjercicio) => void;
  onReactivar: (categoria: CategoriaEjercicio) => void;
}

export function CategoriasEjercicioPanel({
  categorias,
  verEliminadas,
  nuevaCategoria,
  onVerEliminadasChange,
  onNuevaCategoriaChange,
  onSubmit,
  onEliminar,
  onReactivar,
}: Props) {
  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <h3 style={{ margin: 0 }}>Categorías del Desplegable</h3>
        <label
          style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
        >
          <input
            type="checkbox"
            style={{ width: 'auto', margin: 0 }}
            checked={verEliminadas}
            onChange={(e) => onVerEliminadasChange(e.target.checked)}
          />
          Ver eliminadas
        </label>
      </div>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
        Agregá o dá de baja (soft delete) categorías disponibles para el catálogo.
      </p>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <input
          style={{ marginBottom: 0, flex: 1 }}
          placeholder="Ej. Antebrazos, Movilidad, Pliometría..."
          value={nuevaCategoria}
          onChange={(e) => onNuevaCategoriaChange(e.target.value)}
          required
        />
        <button type="submit">+ Agregar</button>
      </form>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
        {categorias.map((categoria) => (
          <span
            key={categoria.id}
            className={`badge ${categoria.activo ? '' : 'inactive'}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
            }}
          >
            <span>
              {categoria.nombre}
              {!categoria.activo ? ' (eliminada)' : ''}
            </span>
            {categoria.activo ? (
              <button
                type="button"
                title="Eliminar categoría (soft delete)"
                onClick={() => onEliminar(categoria)}
                style={{
                  background: 'transparent',
                  color: '#0369a1',
                  padding: '0 2px',
                  fontSize: 14,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            ) : (
              <button
                type="button"
                title="Reactivar categoría"
                onClick={() => onReactivar(categoria)}
                style={{
                  background: 'transparent',
                  color: '#2563eb',
                  padding: '0 2px',
                  fontSize: 12,
                  lineHeight: 1,
                }}
              >
                ↺
              </button>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
