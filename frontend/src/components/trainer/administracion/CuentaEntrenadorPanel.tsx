import type { UsuarioAdminItem } from '../../../services/usuarioService';

interface EditorProps {
  id: number | null;
  nombre: string;
  email: string;
  password: string;
  verPassword: boolean;
  onIniciar: (entrenador: UsuarioAdminItem) => void;
  onNombreChange: (nombre: string) => void;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onTogglePassword: () => void;
  onGuardar: (id: number) => void;
  onCancelar: () => void;
}

interface Props {
  entrenadores: UsuarioAdminItem[];
  loading: boolean;
  editor: EditorProps;
  onPausar: (id: number) => void;
  onReactivar: (id: number) => void;
}

export function CuentaEntrenadorPanel({
  entrenadores,
  loading,
  editor,
  onPausar,
  onReactivar,
}: Props) {
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Cuenta del Entrenador (Control de Pago)</h3>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
        Desde acá administrás las credenciales del entrenador y podés congelar/pausar su cuenta por
        falta de pago. Mientras esté pausada, ni el entrenador ni sus deportistas podrán iniciar
        sesión.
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
            {entrenadores.map((entrenador) => (
              <tr key={entrenador.id}>
                <td>
                  {editor.id === entrenador.id ? (
                    <input
                      value={editor.nombre}
                      onChange={(e) => editor.onNombreChange(e.target.value)}
                      style={{ marginBottom: 0 }}
                    />
                  ) : (
                    <strong>{entrenador.nombre}</strong>
                  )}
                </td>
                <td>
                  {editor.id === entrenador.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <input
                        type="email"
                        value={editor.email}
                        onChange={(e) => editor.onEmailChange(e.target.value)}
                        style={{ marginBottom: 0 }}
                      />
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input
                          type={editor.verPassword ? 'text' : 'password'}
                          value={editor.password}
                          onChange={(e) => editor.onPasswordChange(e.target.value)}
                          placeholder="Nueva contraseña (opcional, mín. 6)"
                          minLength={6}
                          style={{ marginBottom: 0, flex: 1 }}
                        />
                        <button
                          type="button"
                          className="secondary"
                          onClick={editor.onTogglePassword}
                          style={{ whiteSpace: 'nowrap' }}
                        >
                          {editor.verPassword ? 'Ocultar' : 'Ver'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    entrenador.email
                  )}
                </td>
                <td>
                  <span className={`badge ${entrenador.activo ? '' : 'inactive'}`}>
                    {entrenador.activo ? 'Activo' : 'Congelado / Pausado'}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {editor.id === entrenador.id ? (
                    <>
                      <button type="button" onClick={() => editor.onGuardar(entrenador.id)}>
                        Guardar
                      </button>
                      <button type="button" className="secondary" onClick={editor.onCancelar}>
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => editor.onIniciar(entrenador)}
                      >
                        Editar / Contraseña
                      </button>
                      {entrenador.activo ? (
                        <button
                          type="button"
                          className="danger"
                          onClick={() => onPausar(entrenador.id)}
                        >
                          Congelar / Pausar por pago
                        </button>
                      ) : (
                        <button type="button" onClick={() => onReactivar(entrenador.id)}>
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
