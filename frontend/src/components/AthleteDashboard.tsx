import { useState } from 'react';
import { entrenamientoService } from '../services/entrenamientoService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  HorarioTrabajo,
  PuntoEvolucion,
} from '../types/domain';
import { EvolutionPanel } from './EvolutionPanel';

interface Props {
  perfil: Deportista | null;
  rutinas: AdaptacionIndividual[];
  historial: EntrenamientoRealizado[];
  evolucion: PuntoEvolucion[];
  ejercicios: Ejercicio[];
  horarios: HorarioTrabajo[];
  onUpdateEvolucion: (puntos: PuntoEvolucion[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}

type AthleteTab = 'rutina' | 'historial' | 'evolucion' | 'horarios';

export function AthleteDashboard({
  perfil,
  rutinas,
  historial,
  evolucion,
  ejercicios,
  horarios,
  onUpdateEvolucion,
  notify,
}: Props) {
  const [tab, setTab] = useState<AthleteTab>('rutina');
  const [selectedEjId, setSelectedEjId] = useState<number | ''>('');

  async function handleFilterEvolucion(ejId: number | '') {
    setSelectedEjId(ejId);
    if (!perfil) return;
    try {
      const puntos = await entrenamientoService.evolucion(
        perfil.id,
        ejId === '' ? undefined : ejId,
      );
      onUpdateEvolucion(puntos);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al filtrar evolución.', true);
    }
  }

  return (
    <>
      <div className="tabs">
        <button className={`tab ${tab === 'rutina' ? 'active' : ''}`} onClick={() => setTab('rutina')}>
          Mi Rutina
        </button>
        <button
          className={`tab ${tab === 'historial' ? 'active' : ''}`}
          onClick={() => setTab('historial')}
        >
          Historial ({historial.length})
        </button>
        <button
          className={`tab ${tab === 'evolucion' ? 'active' : ''}`}
          onClick={() => setTab('evolucion')}
        >
          Evolución
        </button>
        <button
          className={`tab ${tab === 'horarios' ? 'active' : ''}`}
          onClick={() => setTab('horarios')}
        >
          Horarios del Entrenador
        </button>
      </div>

      {tab === 'rutina' && (
        <div className="card">
          <h3>
            Rutinas asignadas {perfil ? `— ${perfil.nombre}` : ''}{' '}
            {perfil?.objetivo && <span className="badge">{perfil.objetivo}</span>}
          </h3>
          {rutinas.length === 0 && <p style={{ color: '#64748b' }}>Todavía no tenés rutinas asignadas.</p>}
          {rutinas.map((r) => (
            <div key={r.id} style={{ marginBottom: 20 }}>
              <h4 style={{ marginBottom: 6 }}>
                {r.rutinaNombre} {r.notas && <small style={{ color: '#475569' }}>({r.notas})</small>}
              </h4>
              <table>
                <thead>
                  <tr>
                    <th>Orden</th>
                    <th>Ejercicio</th>
                    <th>Series</th>
                    <th>Reps</th>
                    <th>Carga Objetivo</th>
                  </tr>
                </thead>
                <tbody>
                  {r.ejercicios.map((e, idx) => (
                    <tr key={idx}>
                      <td>{e.orden}</td>
                      <td>{e.ejercicioNombre}</td>
                      <td>{e.series}</td>
                      <td>{e.repeticiones}</td>
                      <td>
                        {e.cargaObjetivo} {e.unidadCarga}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {tab === 'historial' && (
        <div className="card">
          <h3>Historial de Entrenamientos Realizados</h3>
          {historial.length === 0 && <p style={{ color: '#64748b' }}>Aún no tenés sesiones registradas.</p>}
          {historial.map((h) => (
            <div
              key={h.id}
              style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 12 }}
            >
              <strong>{new Date(h.fecha).toLocaleDateString()}</strong> —{' '}
              {h.rutinaNombre || 'Sesión libre'}
              {h.observaciones && <p style={{ margin: '4px 0', color: '#475569' }}>{h.observaciones}</p>}
              <ul>
                {h.registros.map((reg, i) => (
                  <li key={i}>
                    <strong>{reg.ejercicioNombre}</strong>: {reg.seriesRealizadas}x
                    {reg.repeticionesRealizadas} — Carga real:{' '}
                    <strong>
                      {reg.cargaUtilizada} {reg.unidadCarga}
                    </strong>
                    {reg.cargaObjetivoPlanificada !== null && (
                      <span style={{ color: '#64748b' }}>
                        {' '}
                        (Planificado: {reg.cargaObjetivoPlanificada} {reg.unidadCarga})
                      </span>
                    )}
                    {reg.molestias && (
                      <span style={{ color: '#b91c1c' }}> — Molestia: {reg.molestias}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {tab === 'evolucion' && (
        <div className="card">
          <h3>Evolución de Desempeño</h3>
          <EvolutionPanel
            ejercicios={ejercicios}
            selectedEjercicioId={selectedEjId}
            onSelectEjercicio={handleFilterEvolucion}
            puntos={evolucion}
          />
        </div>
      )}

      {tab === 'horarios' && (
        <div className="card">
          <h3>Disponibilidad del Personal Trainer</h3>
          {horarios.length === 0 ? (
            <p style={{ color: '#64748b' }}>Sin horarios cargados.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Día</th>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                {horarios.map((h) => (
                  <tr key={h.id}>
                    <td>
                      <strong>{h.diaSemana}</strong>
                    </td>
                    <td>{h.horaInicio}</td>
                    <td>{h.horaFin}</td>
                    <td>{h.notas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
