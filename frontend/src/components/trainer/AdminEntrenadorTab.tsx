import { useCallback, useEffect, useState } from 'react';
import { UsuarioAdminItem, usuarioService } from '../../services/usuarioService';

interface Props {
  notify: (msg: string, isError?: boolean) => void;
}

export function AdminEntrenadorTab({ notify }: Props) {
  const [entrenadores, setEntrenadores] = useState<UsuarioAdminItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [verPassword, setVerPassword] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const lista = await usuarioService.listarEntrenadores();
      setEntrenadores(lista);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cargar entrenadores.', true);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    cargar();
  }, [cargar]);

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

  async function handlePausar(id: number) {
    try {
      await usuarioService.pausarUsuario(id);
      await cargar();
      notify('Cuenta del entrenador pausada por falta de pago (acceso bloqueado para él y sus deportistas).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al pausar cuenta.', true);
    }
  }

  async function handleReactivar(id: number) {
    try {
      await usuarioService.reactivarUsuario(id);
      await cargar();
      notify('Cuenta del entrenador reactivada.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar cuenta.', true);
    }
  }

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Gestión de la Cuenta del Entrenador</h3>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
        Desde acá administrás las credenciales del entrenador y podés pausar su cuenta por falta
        de pago. Mientras esté pausada, ni el entrenador ni sus deportistas podrán iniciar sesión.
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
                    {t.activo ? 'Activo' : 'Pausado (falta de pago)'}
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
                          onClick={() => handlePausar(t.id)}
                        >
                          Pausar por pago
                        </button>
                      ) : (
                        <button type="button" onClick={() => handleReactivar(t.id)}>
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
  );
}
