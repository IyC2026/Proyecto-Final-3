import { useCallback, useEffect, useState } from 'react';
import { ApiError, tokenStorage } from './api/httpClient';
import { AthleteDashboard } from './components/AthleteDashboard';
import { LoginView } from './components/LoginView';
import { TrainerDashboard } from './components/TrainerDashboard';
import { deportistaService } from './services/deportistaService';
import { ejercicioService } from './services/ejercicioService';
import { entrenamientoService } from './services/entrenamientoService';
import { horarioService } from './services/horarioService';
import { rutinaService } from './services/rutinaService';
import { usuarioService } from './services/usuarioService';
import {
  AdaptacionIndividual,
  CategoriaEjercicio,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  EvolucionRutina,
  HorarioTrabajo,
  Rutina,
  Usuario,
} from './types/domain';

export function App() {
  const [user, setUser] = useState<Usuario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState(false);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [incluirInactivos, setIncluirInactivos] = useState(false);
  const [deportistas, setDeportistas] = useState<Deportista[]>([]);
  const [todosDeportistas, setTodosDeportistas] = useState<Deportista[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [categorias, setCategorias] = useState<CategoriaEjercicio[]>([]);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [horarios, setHorarios] = useState<HorarioTrabajo[]>([]);

  // Datos Deportista
  const [miPerfil, setMiPerfil] = useState<Deportista | null>(null);
  const [misRutinas, setMisRutinas] = useState<AdaptacionIndividual[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);
  const [evolucion, setEvolucion] = useState<EvolucionRutina | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    if (isError) {
      setError(msg);
      setOkMsg(null);
    } else {
      setOkMsg(msg);
      setError(null);
      setConnectionError(false);
    }
  }, []);

  const cargarDatos = useCallback(
    async (u: Usuario, mostrarInactivos: boolean) => {
      setLoading(true);
      setConnectionError(false);
      try {
        const [ejs, cats, hors] = await Promise.all([
          ejercicioService.listar(),
          ejercicioService.listarCategorias(),
          horarioService.listar(),
        ]);
        setEjercicios(ejs);
        setCategorias(cats);
        setHorarios(hors);

        if (u.rol === 'PERSONAL_TRAINER' || u.rol === 'ADMIN') {
          const [deportistasVisibles, deportistasTodos, ruts] = await Promise.all([
            deportistaService.listar(mostrarInactivos),
            deportistaService.listar(true),
            rutinaService.listar(),
          ]);
          setDeportistas(deportistasVisibles);
          setTodosDeportistas(deportistasTodos);
          setRutinas(ruts);
        } else {
          const perfil = await deportistaService.miPerfil();
          setMiPerfil(perfil);
          const [ruts, hist, evo] = await Promise.all([
            rutinaService.listarPorDeportista(perfil.id),
            entrenamientoService.historial(perfil.id),
            entrenamientoService.evolucion(perfil.id),
          ]);
          setMisRutinas(ruts);
          setHistorial(hist);
          setEvolucion(evo);
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          usuarioService.logout();
          setUser(null);
          notify('Tu sesión expiró. Iniciá sesión nuevamente.', true);
          return;
        }
        if (err instanceof ApiError && err.status === 0) {
          setConnectionError(true);
        }
        notify(err instanceof Error ? err.message : 'Error al cargar datos.', true);
      } finally {
        setLoading(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    if (tokenStorage.get()) {
      usuarioService
        .me()
        .then((u) => setUser(u))
        .catch(() => tokenStorage.clear());
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    cargarDatos(user, incluirInactivos);
  }, [user, incluirInactivos, cargarDatos]);

  function handleLogout() {
    usuarioService.logout();
    setUser(null);
    setError(null);
    setOkMsg(null);
    setConnectionError(false);
  }

  if (!user) {
    return <LoginView onSuccess={setUser} />;
  }

  return (
    <div>
      <header className="topbar">
        <h1>MVP Entrenamiento Físico (DDD)</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 14 }}>
            {user.nombre} <span className="badge">{user.rol}</span>
          </span>
          <button type="button" className="secondary" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </header>

      <main className="container">
        {error && (
          <div className="alert error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error}</span>
            {connectionError && (
              <button
                type="button"
                className="secondary"
                onClick={() => cargarDatos(user, incluirInactivos)}
              >
                Reintentar
              </button>
            )}
          </div>
        )}
        {okMsg && <div className="alert ok">{okMsg}</div>}
        {loading && <p style={{ color: '#475569' }}>Cargando datos...</p>}

        {user.rol === 'DEPORTISTA' ? (
          <AthleteDashboard
            perfil={miPerfil}
            rutinas={misRutinas}
            historial={historial}
            evolucion={evolucion}
            ejercicios={ejercicios}
            horarios={horarios}
            onUpdateEvolucion={setEvolucion}
            notify={notify}
          />
        ) : (
          <TrainerDashboard
            userRol={user.rol}
            deportistas={deportistas}
            todosDeportistas={todosDeportistas}
            ejercicios={ejercicios}
            categorias={categorias}
            rutinas={rutinas}
            horarios={horarios}
            incluirInactivos={incluirInactivos}
            onToggleInactivos={setIncluirInactivos}
            onReload={() => cargarDatos(user, incluirInactivos)}
            notify={notify}
          />
        )}
      </main>
    </div>
  );
}
