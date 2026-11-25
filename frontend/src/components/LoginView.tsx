import { FormEvent, useState } from 'react';
import { usuarioService } from '../services/usuarioService';
import { RolUsuario, Usuario } from '../types/domain';

interface Props {
  onSuccess: (user: Usuario) => void;
}

export function LoginView({ onSuccess }: Props) {
  const [modo, setModo] = useState<'login' | 'register'>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('trainer@gym.com');
  const [password, setPassword] = useState('123456');
  const [rol, setRol] = useState<RolUsuario>('PERSONAL_TRAINER');
  const [error, setError] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setOkMsg(null);
    setLoading(true);
    try {
      if (modo === 'login') {
        const u = await usuarioService.login(email, password);
        onSuccess(u);
      } else {
        await usuarioService.register(nombre, email, password, rol);
        setOkMsg('Usuario registrado. Ahora podés iniciar sesión.');
        setModo('login');
      }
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
        <p style={{ color: '#475569', fontSize: 14, marginTop: 0 }}>
          Gestión y seguimiento de entrenamientos con DDD.
        </p>

        <div className="tabs" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`tab ${modo === 'login' ? 'active' : ''}`}
            onClick={() => {
              setModo('login');
              setError(null);
            }}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            className={`tab ${modo === 'register' ? 'active' : ''}`}
            onClick={() => {
              setModo('register');
              setError(null);
              setOkMsg(null);
              setEmail('');
              setPassword('');
            }}
          >
            Registrarse
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}
        {okMsg && <div className="alert ok">{okMsg}</div>}

        <form onSubmit={handleSubmit}>
          {modo === 'register' && (
            <>
              <label>Nombre completo</label>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            </>
          )}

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

          {modo === 'register' && (
            <>
              <label>Rol</label>
              <select value={rol} onChange={(e) => setRol(e.target.value as RolUsuario)}>
                <option value="PERSONAL_TRAINER">Personal Trainer</option>
                <option value="DEPORTISTA">Deportista</option>
              </select>
            </>
          )}

          <button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Procesando...' : modo === 'login' ? 'Ingresar' : 'Crear cuenta'}
          </button>
        </form>

        {modo === 'login' && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
              Accesos rápidos de demostración:
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
