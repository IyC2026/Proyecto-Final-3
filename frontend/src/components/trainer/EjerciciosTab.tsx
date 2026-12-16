import { FormEvent, useEffect, useState } from 'react';
import { ejercicioService } from '../../services/ejercicioService';
import { CategoriaEjercicio, Ejercicio } from '../../types/domain';

const PAGE_SIZE = 5;

interface Props {
  ejercicios: Ejercicio[];
  categorias: CategoriaEjercicio[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function EjerciciosTab({ ejercicios, categorias, onReload, notify }: Props) {
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState<string>('');
  const [descripcion, setDescripcion] = useState('');

  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [verCatEliminadas, setVerCatEliminadas] = useState(false);
  const [todasCategorias, setTodasCategorias] = useState<CategoriaEjercicio[]>(categorias);

  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [verEjEliminados, setVerEjEliminados] = useState(false);
  const [todosEjercicios, setTodosEjercicios] = useState<Ejercicio[]>(ejercicios);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editGrupo, setEditGrupo] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!grupo && categorias.length > 0) {
      setGrupo(categorias[0].nombre);
    } else if (grupo && categorias.length > 0 && !categorias.some((c) => c.nombre === grupo)) {
      setGrupo(categorias[0].nombre);
    }
  }, [categorias, grupo]);

  useEffect(() => {
    if (verCatEliminadas) {
      ejercicioService
        .listarCategorias(true)
        .then(setTodasCategorias)
        .catch(() => {});
    } else {
      setTodasCategorias(categorias);
    }
  }, [verCatEliminadas, categorias]);

  useEffect(() => {
    if (verEjEliminados) {
      ejercicioService
        .listar(true)
        .then(setTodosEjercicios)
        .catch(() => {});
    } else {
      setTodosEjercicios(ejercicios);
    }
  }, [verEjEliminados, ejercicios]);

  const listaEjerciciosBase = verEjEliminados ? todosEjercicios : ejercicios;
  const listaCategoriasBase = verCatEliminadas ? todasCategorias : categorias;

  const filtrados = listaEjerciciosBase.filter((e) => {
    const coincideTexto = e.nombre.toLowerCase().includes(filtroTexto.toLowerCase());
    const coincideCat = !filtroCategoria || e.grupoMuscular === filtroCategoria;
    return coincideTexto && coincideCat;
  });
  const totalPages = Math.ceil(filtrados.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const ejerciciosPagina = filtrados.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [currentPage, page]);

  async function handleCreateCategoria(e: FormEvent) {
    e.preventDefault();
    try {
      const creada = await ejercicioService.crearCategoria(nuevaCategoria);
      setNuevaCategoria('');
      await onReload();
      setGrupo(creada.nombre);
      notify(`Categoría "${creada.nombre}" disponible en el desplegable.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al crear categoría.', true);
    }
  }

  async function handleDeleteCategoria(cat: CategoriaEjercicio) {
    try {
      await ejercicioService.eliminarCategoria(cat.id);
      await onReload();
      notify(`Categoría "${cat.nombre}" dada de baja (soft delete).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al eliminar categoría.', true);
    }
  }

  async function handleReactivarCategoria(cat: CategoriaEjercicio) {
    try {
      await ejercicioService.reactivarCategoria(cat.id);
      await onReload();
      notify(`Categoría "${cat.nombre}" reactivada.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar categoría.', true);
    }
  }

  async function handleCreateEjercicio(e: FormEvent) {
    e.preventDefault();
    try {
      await ejercicioService.crear(nombre, descripcion, grupo);
      setNombre('');
      setDescripcion('');
      await onReload();
      notify('Ejercicio agregado al catálogo.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al crear ejercicio.', true);
    }
  }

  async function handleSaveEdit(id: number) {
    try {
      await ejercicioService.actualizar(id, editNombre, editDesc, editGrupo);
      setEditingId(null);
      await onReload();
      notify('Ejercicio actualizado.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al editar ejercicio.', true);
    }
  }

  async function handleDeleteEjercicio(ej: Ejercicio) {
    try {
      await ejercicioService.eliminar(ej.id);
      await onReload();
      notify(`Ejercicio "${ej.nombre}" eliminado del catálogo (soft delete).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al eliminar ejercicio.', true);
    }
  }

  async function handleReactivarEjercicio(ej: Ejercicio) {
    try {
      await ejercicioService.reactivar(ej.id);
      await onReload();
      notify(`Ejercicio "${ej.nombre}" reactivado.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar ejercicio.', true);
    }
  }

  return (
    <div className="grid">
      <div>
        <div className="card">
          <h3>Nuevo Ejercicio</h3>
          <form onSubmit={handleCreateEjercicio}>
            <label>Nombre</label>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />

            <label>Categoría / Grupo Muscular</label>
            <select value={grupo} onChange={(e) => setGrupo(e.target.value)} required>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.nombre}>
                  {cat.nombre}
                </option>
              ))}
            </select>

            <label>Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
            />
            <button type="submit" disabled={categorias.length === 0}>
              Crear ejercicio
            </button>
          </form>
        </div>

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
                checked={verCatEliminadas}
                onChange={(e) => setVerCatEliminadas(e.target.checked)}
              />
              Ver eliminadas
            </label>
          </div>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
            Agregá o dá de baja (soft delete) categorías disponibles para el catálogo.
          </p>
          <form
            onSubmit={handleCreateCategoria}
            style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}
          >
            <input
              style={{ marginBottom: 0, flex: 1 }}
              placeholder="Ej. Antebrazos, Movilidad, Pliometría..."
              value={nuevaCategoria}
              onChange={(e) => setNuevaCategoria(e.target.value)}
              required
            />
            <button type="submit">+ Agregar</button>
          </form>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
            {listaCategoriasBase.map((c) => (
              <span
                key={c.id}
                className={`badge ${c.activo ? '' : 'inactive'}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px',
                }}
              >
                <span>
                  {c.nombre}
                  {!c.activo ? ' (eliminada)' : ''}
                </span>
                {c.activo ? (
                  <button
                    type="button"
                    title="Eliminar categoría (soft delete)"
                    onClick={() => handleDeleteCategoria(c)}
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
                    onClick={() => handleReactivarCategoria(c)}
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
      </div>

      <div className={`card ${totalPages > 1 ? 'paginated-list-card' : ''}`}>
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
              checked={verEjEliminados}
              onChange={(e) => {
                setPage(1);
                setVerEjEliminados(e.target.checked);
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
              setPage(1);
              setFiltroTexto(e.target.value);
            }}
          />
          <select
            style={{ flex: 1 }}
            value={filtroCategoria}
            onChange={(e) => {
              setPage(1);
              setFiltroCategoria(e.target.value);
            }}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.nombre}>
                {c.nombre}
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
              {ejerciciosPagina.map((ej) => (
                <tr key={ej.id} style={{ opacity: ej.activo ? 1 : 0.65 }}>
                  <td data-label="Nombre">
                    {editingId === ej.id ? (
                      <>
                        <input
                          value={editNombre}
                          onChange={(e) => setEditNombre(e.target.value)}
                          style={{ marginBottom: 4 }}
                        />
                        <input
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Descripción"
                          style={{ marginBottom: 0 }}
                        />
                      </>
                    ) : (
                      <>
                        <strong>{ej.nombre}</strong>
                        {!ej.activo && (
                          <>
                            {' '}
                            <span className="badge inactive">Eliminado</span>
                          </>
                        )}
                        {ej.descripcion && (
                          <>
                            <br />
                            <small style={{ color: '#64748b' }}>{ej.descripcion}</small>
                          </>
                        )}
                      </>
                    )}
                  </td>
                  <td data-label="Categoría">
                    {editingId === ej.id ? (
                      <select
                        value={editGrupo}
                        onChange={(e) => setEditGrupo(e.target.value)}
                        style={{ marginBottom: 0 }}
                      >
                        {categorias.map((c) => (
                          <option key={c.id} value={c.nombre}>
                            {c.nombre}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="badge">{ej.grupoMuscular}</span>
                    )}
                  </td>
                  <td data-label="Acciones">
                    {editingId === ej.id ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" onClick={() => handleSaveEdit(ej.id)}>
                          Guardar
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => setEditingId(null)}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {ej.activo ? (
                          <>
                            <button
                              type="button"
                              className="secondary"
                              onClick={() => {
                                setEditingId(ej.id);
                                setEditNombre(ej.nombre);
                                setEditGrupo(ej.grupoMuscular);
                                setEditDesc(ej.descripcion);
                              }}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => handleDeleteEjercicio(ej)}
                            >
                              Eliminar
                            </button>
                          </>
                        ) : (
                          <button type="button" onClick={() => handleReactivarEjercicio(ej)}>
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
        {totalPages > 1 && (
          <div className="pagination">
            <span>
              Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtrados.length)} de {filtrados.length}
            </span>
            <nav aria-label="Paginación del catálogo de ejercicios">
              <button
                type="button"
                className="secondary"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Anterior
              </button>
              <span aria-current="page">
                Página {currentPage} de {totalPages}
              </span>
              <button
                type="button"
                className="secondary"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
