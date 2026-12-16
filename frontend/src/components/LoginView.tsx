import { FormEvent, useState } from 'react';
import { usuarioService } from '../services/usuarioService';
import { Usuario } from '../types/domain';

interface Props {
  onSuccess: (user: Usuario) => void;
}

export function LoginView({ onSuccess }: Props) {
  const [email, setEmail] = useState('trainer@gym.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const u = await usuarioService.login(email, password);
      onSuccess(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460, marginTop: 48 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Entrenamiento Físico — MVP</h2>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 0 }}>
          Iniciá sesión con las credenciales asignadas por tu entrenador o administrador.
        </p>

        {error && <div className="alert error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />

          <label>Contraseña</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            minLength={6}
            required
          />

          <button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Procesando...' : 'Ingresar'}
          </button>
        </form>

        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
            Accesos rápidos de demostración:
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="secondary"
              style={{ flex: 1 }}
              onClick={() => {
                setEmail('trainer@gym.com');
                setPassword('123456');
              }}
            >
              Demo Trainer
            </button>
            <button
              type="button"
              className="secondary"
              style={{ flex: 1 }}
              onClick={() => {
                setEmail('deportista@gym.com');
                setPassword('123456');
              }}
            >
              Demo Deportista
            </button>
            <button
              type="button"
              className="secondary"
              style={{ flex: 1 }}
              onClick={() => {
                setEmail('admin@gym.com');
                setPassword('123456');
              }}
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
