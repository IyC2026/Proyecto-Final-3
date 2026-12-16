import { useCallback, useEffect, useState } from 'react';
import { deportistaService } from '../../services/deportistaService';
import { UsuarioAdminItem, usuarioService } from '../../services/usuarioService';
import { Deportista } from '../../types/domain';

interface Props {
  onReload?: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

const ATHLETES_PER_PAGE = 5;

export function AdminEntrenadorTab({ onReload, notify }: Props) {
  const [entrenadores, setEntrenadores] = useState<UsuarioAdminItem[]>([]);
  const [deportistas, setDeportistas] = useState<Deportista[]>([]);
  const [deportistasPage, setDeportistasPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const totalDeportistasPages = Math.ceil(deportistas.length / ATHLETES_PER_PAGE);
  const currentDeportistasPage = Math.min(
    deportistasPage,
    Math.max(totalDeportistasPages, 1),
  );
  const deportistasPagina = deportistas.slice(
    (currentDeportistasPage - 1) * ATHLETES_PER_PAGE,
    currentDeportistasPage * ATHLETES_PER_PAGE,
  );

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [verPassword, setVerPassword] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [listaEntrenadores, listaDeportistas] = await Promise.all([
        usuarioService.listarEntrenadores(),
        deportistaService.listar(true),
      ]);
      setEntrenadores(listaEntrenadores);
      setDeportistas(listaDeportistas);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cargar cuentas.', true);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (deportistasPage !== currentDeportistasPage) {
      setDeportistasPage(currentDeportistasPage);
    }
  }, [currentDeportistasPage, deportistasPage]);

  async function handleGuardar(id: number) {
    try {
      const payload: { nombre?: string; email?: string; password?: string } = {
        nombre: editNombre,
        email: editEmail,
      };
      if (editPassword.trim()) {
        payload.password = editPassword.trim();
      }
      await usuarioService.actualizarUsuario(id, payload);
      setEditingId(null);
      setEditPassword('');
      await cargar();
      notify('Datos del entrenador actualizados.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al actualizar entrenador.', true);
    }
  }

  async function handlePausarEntrenador(id: number) {
    try {
      await usuarioService.pausarUsuario(id);
      await cargar();
      notify(
        'Cuenta del entrenador congelada por falta de pago (acceso bloqueado para él y sus deportistas).',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al congelar cuenta.', true);
    }
  }

  async function handleReactivarEntrenador(id: number) {
    try {
      await usuarioService.reactivarUsuario(id);
      await cargar();
      notify('Cuenta del entrenador reactivada.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar cuenta.', true);
    }
  }

  async function handleCongelarDeportista(dep: Deportista) {
    try {
      await deportistaService.desvincular(dep.id);
      await cargar();
      if (onReload) await onReload();
      notify(`Cuenta de ${dep.nombre} congelada/pausada (su historial se conserva).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al congelar deportista.', true);
    }
  }

  async function handleReactivarDeportista(dep: Deportista) {
    try {
      await deportistaService.reactivar(dep.id);
      await cargar();
      if (onReload) await onReload();
      notify(`Cuenta de ${dep.nombre} reactivada.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar deportista.', true);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Cuenta del Entrenador (Control de Pago)</h3>
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
          Desde acá administrás las credenciales del entrenador y podés congelar/pausar su cuenta
          por falta de pago. Mientras esté pausada, ni el entrenador ni sus deportistas podrán
          iniciar sesión.
        </p>

        {loading ? (
          <p style={{ color: '#64748b' }}>Cargando...</p>
        ) : entrenadores.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay entrenadores registrados.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Entrenador</th>
                <th>Email</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {entrenadores.map((t) => (
                <tr key={t.id}>
                  <td>
                    {editingId === t.id ? (
                      <input
                        value={editNombre}
                        onChange={(e) => setEditNombre(e.target.value)}
                        style={{ marginBottom: 0 }}
                      />
                    ) : (
                      <strong>{t.nombre}</strong>
                    )}
                  </td>
                  <td>
                    {editingId === t.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          style={{ marginBottom: 0 }}
                        />
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input
                            type={verPassword ? 'text' : 'password'}
                            value={editPassword}
                            onChange={(e) => setEditPassword(e.target.value)}
                            placeholder="Nueva contraseña (opcional, mín. 6)"
                            minLength={6}
                            style={{ marginBottom: 0, flex: 1 }}
                          />
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => setVerPassword((v) => !v)}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            {verPassword ? 'Ocultar' : 'Ver'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      t.email
                    )}
                  </td>
                  <td>
                    <span className={`badge ${t.activo ? '' : 'inactive'}`}>
                      {t.activo ? 'Activo' : 'Congelado / Pausado'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {editingId === t.id ? (
                      <>
                        <button type="button" onClick={() => handleGuardar(t.id)}>
                          Guardar
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => {
                            setEditingId(null);
                            setEditPassword('');
                          }}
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
                            setEditingId(t.id);
                            setEditNombre(t.nombre);
                            setEditEmail(t.email);
                            setEditPassword('');
                          }}
                        >
                          Editar / Contraseña
                        </button>
                        {t.activo ? (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handlePausarEntrenador(t.id)}
                          >
                            Congelar / Pausar por pago
                          </button>
                        ) : (
                          <button type="button" onClick={() => handleReactivarEntrenador(t.id)}>
                            Reactivar cuenta
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Cuentas de Deportistas del Entrenador</h3>
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
          Podés congelar/pausar de forma individual la cuenta de cualquier deportista (por ejemplo,
          ante un problema o solicitud del entrenador) sin perder su historial.
        </p>

        {loading ? (
          <p style={{ color: '#64748b' }}>Cargando...</p>
        ) : deportistas.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay deportistas registrados.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Deportista</th>
                <th>Email</th>
                <th>Objetivo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {deportistasPagina.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.nombre}</strong>
                  </td>
                  <td>{d.email}</td>
                  <td>{d.objetivo || '-'}</td>
                  <td>
                    <span className={`badge ${d.activo ? '' : 'inactive'}`}>
                      {d.activo ? 'Activo' : 'Congelado / Pausado'}
                    </span>
                  </td>
                  <td>
                    {d.activo ? (
                      <button
                        type="button"
                        className="danger"
                        onClick={() => handleCongelarDeportista(d)}
                      >
                        Congelar cuenta
                      </button>
                    ) : (
                      <button type="button" onClick={() => handleReactivarDeportista(d)}>
                        Reactivar cuenta
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && totalDeportistasPages > 1 && (
          <div className="pagination">
            <span>
              Mostrando {(currentDeportistasPage - 1) * ATHLETES_PER_PAGE + 1}–
              {Math.min(currentDeportistasPage * ATHLETES_PER_PAGE, deportistas.length)} de{' '}
              {deportistas.length}
            </span>
            <nav aria-label="Paginación de cuentas de deportistas">
              <button
                type="button"
                className="secondary"
                onClick={() => setDeportistasPage(currentDeportistasPage - 1)}
                disabled={currentDeportistasPage === 1}
              >
                Anterior
              </button>
              <span aria-current="page">
                Página {currentDeportistasPage} de {totalDeportistasPages}
              </span>
              <button
                type="button"
                className="secondary"
                onClick={() => setDeportistasPage(currentDeportistasPage + 1)}
                disabled={currentDeportistasPage === totalDeportistasPages}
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
