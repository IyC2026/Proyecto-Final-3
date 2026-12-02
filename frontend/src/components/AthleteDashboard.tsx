import { useState } from 'react';
import { entrenamientoService } from '../services/entrenamientoService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EntrenamientoRealizado,
  EvolucionRutina,
  HorarioTrabajo,
} from '../types/domain';
import { EvolutionPanel } from './EvolutionPanel';
import { CalendarioHorarios } from './CalendarioHorarios';
import { HistorialRegistrosPorDia } from './HistorialRegistrosPorDia';
import { RutinaTablaPorDias } from './RutinaTablaPorDias';
import { AgrupacionHistorial, agruparHistorial } from '../utils/historialGrouping';

interface Props {
  perfil: Deportista | null;
  rutinas: AdaptacionIndividual[];
  historial: EntrenamientoRealizado[];
  evolucion: EvolucionRutina | null;
  ejercicios: Ejercicio[];
  horarios: HorarioTrabajo[];
  onUpdateEvolucion: (evo: EvolucionRutina) => void;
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
  const [agrupacionHist, setAgrupacionHist] = useState<AgrupacionHistorial>('semana');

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
              <RutinaTablaPorDias ejercicios={r.ejercicios} />
            </div>
          ))}
        </div>
      )}

      {tab === 'historial' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ margin: 0 }}>Historial de Entrenamientos Realizados</h3>
            <select
              style={{ marginBottom: 0, width: 190 }}
              value={agrupacionHist}
              onChange={(e) => setAgrupacionHist(e.target.value as AgrupacionHistorial)}
            >
              <option value="semana">Agrupar por semana</option>
              <option value="mes">Agrupar por mes</option>
              <option value="anio">Agrupar por año</option>
              <option value="ninguna">Sin agrupar</option>
            </select>
          </div>
          {historial.length === 0 && <p style={{ color: '#64748b' }}>Aún no tenés sesiones registradas.</p>}
          {agruparHistorial(historial, agrupacionHist).map((grupo) => (
            <div key={grupo.key} style={{ marginBottom: 16 }}>
              {grupo.titulo && (
                <div
                  style={{
                    background: '#f1f5f9',
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 13,
                    color: '#1e293b',
                    marginBottom: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{grupo.titulo}</span>
                  <span>{grupo.sesiones.length} sesión(es)</span>
                </div>
              )}
              {grupo.sesiones.map((h) => (
                <div
                  key={h.id}
                  style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 12 }}
                >
                  <strong>{new Date(h.fecha).toLocaleDateString()}</strong> —{' '}
                  {h.rutinaNombre || 'Sesión libre'}
                  {h.observaciones && <p style={{ margin: '4px 0', color: '#475569' }}>{h.observaciones}</p>}
                  <HistorialRegistrosPorDia registros={h.registros} />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab === 'evolucion' && (
        <div className="card">
          <h3>Evolución de mi Rutina Vigente</h3>
          <EvolutionPanel evolucion={evolucion} />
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
          <CalendarioHorarios
            horarios={horarios}
            esDeportista
            deportistaIdActual={perfil?.id}
            notify={notify}
          />
        </div>
      )}
    </>
  );
}
