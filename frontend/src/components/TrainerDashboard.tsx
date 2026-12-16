import { useState } from 'react';
import {
  CategoriaEjercicio,
  Deportista,
  Ejercicio,
  HorarioTrabajo,
  RolUsuario,
  Rutina,
} from '../types/domain';
import { AdminEntrenadorTab } from './trainer/AdminEntrenadorTab';
import { DeportistasTab } from './trainer/DeportistasTab';
import { EjerciciosTab } from './trainer/EjerciciosTab';
import { HorariosTab } from './trainer/HorariosTab';
import { RutinasTab } from './trainer/RutinasTab';
import { SeguimientoTab } from './trainer/SeguimientoTab';
import { SesionTab } from './trainer/SesionTab';

type TrainerTab =
  | 'deportistas'
  | 'ejercicios'
  | 'rutinas'
  | 'sesion'
  | 'seguimiento'
  | 'horarios'
  | 'admin-entrenador';

const TAB_LABELS: Record<TrainerTab, string> = {
  deportistas: 'Deportistas',
  ejercicios: 'Catálogo Ejercicios',
  rutinas: 'Rutinas y Adaptaciones',
  sesion: 'Registrar Sesión',
  seguimiento: 'Historial y Evolución',
  horarios: 'Horarios',
  'admin-entrenador': 'Cuenta del Entrenador',
};

interface Props {
  userRol: RolUsuario;
  deportistas: Deportista[];
  todosDeportistas: Deportista[];
  ejercicios: Ejercicio[];
  categorias: CategoriaEjercicio[];
  rutinas: Rutina[];
  horarios: HorarioTrabajo[];
  incluirInactivos: boolean;
  onToggleInactivos: (val: boolean) => void;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function TrainerDashboard({
  userRol,
  deportistas,
  todosDeportistas,
  ejercicios,
  categorias,
  rutinas,
  horarios,
  incluirInactivos,
  onToggleInactivos,
  onReload,
  notify,
}: Props) {
  const [tab, setTab] = useState<TrainerTab>('deportistas');
  const visibleTabs = (Object.keys(TAB_LABELS) as TrainerTab[]).filter(
    (t) => t !== 'admin-entrenador' || userRol === 'ADMIN',
  );

  return (
    <>
      <div className="tabs">
        {visibleTabs.map((t) => (
          <button
            key={t}
            type="button"
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === 'deportistas' && (
        <DeportistasTab
          deportistas={deportistas}
          incluirInactivos={incluirInactivos}
          onToggleInactivos={onToggleInactivos}
          onReload={onReload}
          notify={notify}
        />
      )}

      {tab === 'ejercicios' && (
        <EjerciciosTab
          ejercicios={ejercicios}
          categorias={categorias}
          onReload={onReload}
          notify={notify}
        />
      )}

      {tab === 'rutinas' && (
        <RutinasTab
          rutinas={rutinas}
          ejercicios={ejercicios}
          deportistas={todosDeportistas}
          onReload={onReload}
          notify={notify}
        />
      )}

      {tab === 'sesion' && (
        <SesionTab
          deportistas={todosDeportistas}
          ejercicios={ejercicios}
          onSaved={async () => {
            await onReload();
          }}
          notify={notify}
        />
      )}

      {tab === 'seguimiento' && (
        <SeguimientoTab deportistas={todosDeportistas} ejercicios={ejercicios} notify={notify} />
      )}

      {tab === 'horarios' && (
        <HorariosTab horarios={horarios} onReload={onReload} notify={notify} />
      )}

      {tab === 'admin-entrenador' && userRol === 'ADMIN' && (
        <AdminEntrenadorTab onReload={onReload} notify={notify} />
      )}
    </>
  );
}
