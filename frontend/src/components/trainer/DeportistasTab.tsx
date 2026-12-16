import { FormEvent, useEffect, useState } from 'react';
import { deportistaService } from '../../services/deportistaService';
import { Deportista } from '../../types/domain';

const PAGE_SIZE = 3;

interface Props {
  deportistas: Deportista[];
  incluirInactivos: boolean;
  onToggleInactivos: (val: boolean) => void;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function DeportistasTab({
  deportistas,
  incluirInactivos,
  onToggleInactivos,
  onReload,
  notify,
}: Props) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editObjetivo, setEditObjetivo] = useState('');
  const [passwordId, setPasswordId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(deportistas.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const visibleDeportistas = deportistas.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [currentPage, page]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await deportistaService.crear(
        nombre,
        email,
        objetivo,
        password.trim() ? password.trim() : undefined,
      );
      setNombre('');
      setEmail('');
      setPassword('');
      setObjetivo('');
      await onReload();
      notify('Deportista registrado y asociado correctamente.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al registrar deportista.', true);
    }
  }

  async function handleCambiarPassword(id: number) {
    if (newPassword.trim().length < 6) {
      notify('La contraseña debe tener al menos 6 caracteres.', true);
      return;
    }
    try {
      await deportistaService.cambiarPassword(id, newPassword.trim());
      setPasswordId(null);
      setNewPassword('');
      notify('Contraseña del deportista actualizada.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cambiar contraseña.', true);
    }
  }

  async function handleSaveEdit(id: number) {
    try {
      await deportistaService.actualizar(id, editNombre, editObjetivo);
      setEditingId(null);
      await onReload();
      notify('Datos del deportista actualizados.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al actualizar.', true);
    }
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Registrar Deportista</h3>
        <form onSubmit={handleCreate}>
          <label>Nombre completo</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Contraseña inicial (opcional, por defecto 123456)</label>
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            placeholder="Dejá vacío para usar 123456"
          />
          <label>Objetivo</label>
          <input
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            placeholder="Ej. Fuerza e hipertrofia"
          />
          <button type="submit">Agregar deportista</button>
        </form>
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
          <h3 style={{ margin: 0 }}>Mis Deportistas</h3>
          <label
            style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
          >
            <input
              type="checkbox"
              style={{ width: 'auto', margin: 0 }}
              checked={incluirInactivos}
              onChange={(e) => {
                setPage(1);
                onToggleInactivos(e.target.checked);
              }}
            />
            Ver desvinculados (R16)
          </label>
        </div>

        {deportistas.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay deportistas registrados.</p>
        ) : (
          <div className="paginated-table-container">
            <table className="athlete-table">
              <thead>
                <tr>
                  <th>Deportista</th>
                  <th>Objetivo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibleDeportistas.map((a) => (
                  <tr key={a.id}>
                    <td data-label="Deportista">
                      {editingId === a.id ? (
                        <input
                          value={editNombre}
                          onChange={(e) => setEditNombre(e.target.value)}
                          style={{ marginBottom: 0 }}
                        />
                      ) : (
                        <>
                          <strong>{a.nombre}</strong>
                          <br />
                          <small style={{ color: '#64748b' }}>{a.email}</small>
                        </>
                      )}
                    </td>
                    <td data-label="Objetivo">
                      {editingId === a.id ? (
                        <input
                          value={editObjetivo}
                          onChange={(e) => setEditObjetivo(e.target.value)}
                          style={{ marginBottom: 0 }}
                        />
                      ) : (
                        a.objetivo
                      )}
                    </td>
                    <td data-label="Estado">
                      <span className={`badge ${a.activo ? '' : 'inactive'}`}>
                        {a.activo ? 'Activo' : 'Desvinculado'}
                      </span>
                    </td>
                    <td data-label="Acciones" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {editingId === a.id ? (
                        <>
                          <button type="button" onClick={() => handleSaveEdit(a.id)}>
                            Guardar
                          </button>
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => setEditingId(null)}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => {
                              setEditingId(a.id);
                              setEditNombre(a.nombre);
                              setEditObjetivo(a.objetivo);
                              setPasswordId(null);
                            }}
                          >
                            Editar
                          </button>
                          {passwordId === a.id ? (
                            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                              <input
                                type="text"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Nueva clave (mín. 6)"
                                minLength={6}
                                style={{ marginBottom: 0, width: 150 }}
                              />
                              <button type="button" onClick={() => handleCambiarPassword(a.id)}>
                                Guardar
                              </button>
                              <button
                                type="button"
                                className="secondary"
                                onClick={() => {
                                  setPasswordId(null);
                                  setNewPassword('');
                                }}
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="secondary"
                              onClick={() => {
                                setPasswordId(a.id);
                                setNewPassword('');
                                setEditingId(null);
                              }}
                            >
                              Contraseña
                            </button>
                          )}
                          {a.activo ? (
                            <button
                              type="button"
                              className="danger"
                              onClick={async () => {
                                try {
                                  await deportistaService.desvincular(a.id);
                                  await onReload();
                                  notify(
                                    'Deportista pausado/desvinculado (su historial se conserva).',
                                  );
                                } catch (err) {
                                  notify(err instanceof Error ? err.message : 'Error', true);
                                }
                              }}
                            >
                              Pausar / Desvincular
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await deportistaService.reactivar(a.id);
                                  await onReload();
                                  notify('Deportista reactivado.');
                                } catch (err) {
                                  notify(err instanceof Error ? err.message : 'Error', true);
                                }
                              }}
                            >
                              Reactivar acceso
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="pagination">
            <span>
              Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, deportistas.length)} de {deportistas.length}
            </span>
            <nav aria-label="Paginación de deportistas">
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
