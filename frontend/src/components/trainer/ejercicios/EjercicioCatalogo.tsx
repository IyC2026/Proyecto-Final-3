import { useState } from 'react';
import type { CategoriaEjercicio, Ejercicio } from '../../../types/domain';
import { Pagination } from '../../Pagination';
import { usePagination } from '../../../hooks/usePagination';

const PAGE_SIZE = 5;

interface EditorProps {
  id: number | null;
  nombre: string;
  grupo: string;
  descripcion: string;
  onStart: (ejercicio: Ejercicio) => void;
  onNombreChange: (nombre: string) => void;
  onGrupoChange: (grupo: string) => void;
  onDescripcionChange: (descripcion: string) => void;
  onSave: (id: number) => void;
  onCancel: () => void;
}

interface Props {
  ejercicios: Ejercicio[];
  categorias: CategoriaEjercicio[];
  verEliminados: boolean;
  onVerEliminadosChange: (verEliminados: boolean) => void;
  editor: EditorProps;
  onEliminar: (ejercicio: Ejercicio) => void;
  onReactivar: (ejercicio: Ejercicio) => void;
}

export function EjercicioCatalogo({
  ejercicios,
  categorias,
  verEliminados,
  onVerEliminadosChange,
  editor,
  onEliminar,
  onReactivar,
}: Props) {
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const filtrados = ejercicios.filter((ejercicio) => {
    const coincideTexto = ejercicio.nombre.toLowerCase().includes(filtroTexto.toLowerCase());
    const coincideCategoria = !filtroCategoria || ejercicio.grupoMuscular === filtroCategoria;
    return coincideTexto && coincideCategoria;
  });
  const pagination = usePagination(filtrados, PAGE_SIZE);

  return (
    <div className={`card ${pagination.totalPages > 1 ? 'paginated-list-card' : ''}`}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0 }}>Catálogo de Ejercicios ({filtrados.length})</h3>
        <label
          style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
        >
          <input
            type="checkbox"
            style={{ width: 'auto', margin: 0 }}
            checked={verEliminados}
            onChange={(e) => {
              pagination.setPage(1);
              onVerEliminadosChange(e.target.checked);
            }}
          />
          Ver eliminados
        </label>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          style={{ flex: 1 }}
          placeholder="Buscar por nombre..."
          value={filtroTexto}
          onChange={(e) => {
            pagination.setPage(1);
            setFiltroTexto(e.target.value);
          }}
        />
        <select
          style={{ flex: 1 }}
          value={filtroCategoria}
          onChange={(e) => {
            pagination.setPage(1);
            setFiltroCategoria(e.target.value);
          }}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.nombre}>
              {categoria.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="paginated-table-container">
        <table className="exercise-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pagination.items.map((ejercicio) => (
              <tr key={ejercicio.id} style={{ opacity: ejercicio.activo ? 1 : 0.65 }}>
                <td data-label="Nombre">
                  {editor.id === ejercicio.id ? (
                    <>
                      <input
                        value={editor.nombre}
                        onChange={(e) => editor.onNombreChange(e.target.value)}
                        style={{ marginBottom: 4 }}
                      />
                      <input
                        value={editor.descripcion}
                        onChange={(e) => editor.onDescripcionChange(e.target.value)}
                        placeholder="Descripción"
                        style={{ marginBottom: 0 }}
                      />
                    </>
                  ) : (
                    <>
                      <strong>{ejercicio.nombre}</strong>
                      {!ejercicio.activo && (
                        <>
                          {' '}
                          <span className="badge inactive">Eliminado</span>
                        </>
                      )}
                      {ejercicio.descripcion && (
                        <>
                          <br />
                          <small style={{ color: '#64748b' }}>{ejercicio.descripcion}</small>
                        </>
                      )}
                    </>
                  )}
                </td>
                <td data-label="Categoría">
                  {editor.id === ejercicio.id ? (
                    <select
                      value={editor.grupo}
                      onChange={(e) => editor.onGrupoChange(e.target.value)}
                      style={{ marginBottom: 0 }}
                    >
                      {categorias.map((categoria) => (
                        <option key={categoria.id} value={categoria.nombre}>
                          {categoria.nombre}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="badge">{ejercicio.grupoMuscular}</span>
                  )}
                </td>
                <td data-label="Acciones">
                  {editor.id === ejercicio.id ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" onClick={() => editor.onSave(ejercicio.id)}>
                        Guardar
                      </button>
                      <button type="button" className="secondary" onClick={editor.onCancel}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ejercicio.activo ? (
                        <>
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => editor.onStart(ejercicio)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => onEliminar(ejercicio)}
                          >
                            Eliminar
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => onReactivar(ejercicio)}>
                          Reactivar
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={filtrados.length}
        pageSize={PAGE_SIZE}
        ariaLabel="Paginación del catálogo de ejercicios"
        onPageChange={pagination.setPage}
      />
    </div>
  );
}
