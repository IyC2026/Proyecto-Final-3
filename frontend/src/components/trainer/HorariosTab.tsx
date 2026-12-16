import { FormEvent, useState } from 'react';
import { horarioService } from '../../services/horarioService';
import { HorarioTrabajo } from '../../types/domain';
import { CalendarioHorarios } from '../CalendarioHorarios';

interface Props {
  horarios: HorarioTrabajo[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export function HorariosTab({ horarios, onReload, notify }: Props) {
  const [dia, setDia] = useState('Lunes');
  const [inicio, setInicio] = useState('08:00');
  const [fin, setFin] = useState('12:00');
  const [notas, setNotas] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await horarioService.crear(dia, inicio, fin, notas);
      setNotas('');
      await onReload();
      notify('Bloque horario registrado.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al registrar horario.', true);
    }
  }

  return (
    <>
      <div className="grid">
        <div className="card">
          <h3>Agregar Disponibilidad Horaria</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
            Organizá tus franjas de trabajo (sin sistema de reservas).
          </p>
          <form onSubmit={handleSubmit}>
            <label>Día de la semana</label>
            <select value={dia} onChange={(e) => setDia(e.target.value)}>
              {DIAS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <label>Hora inicio (HH:MM)</label>
                <input value={inicio} onChange={(e) => setInicio(e.target.value)} required />
              </div>
              <div style={{ flex: 1 }}>
                <label>Hora fin (HH:MM)</label>
                <input value={fin} onChange={(e) => setFin(e.target.value)} required />
              </div>
            </div>
            <label>Notas</label>
            <input
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. Turno mañana"
            />
            <button type="submit">Agregar bloque</button>
          </form>
        </div>

        <div className="card">
          <h3>Mis Horarios de Trabajo</h3>
          {horarios.length === 0 ? (
            <p style={{ color: '#64748b' }}>No hay bloques cargados.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Día</th>
                  <th>Franja</th>
                  <th>Notas</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {horarios.map((h) => (
                  <tr key={h.id}>
                    <td>
                      <strong>{h.diaSemana}</strong>
                    </td>
                    <td>
                      {h.horaInicio} - {h.horaFin}
                    </td>
                    <td>{h.notas}</td>
                    <td>
                      <button
                        type="button"
                        className="danger"
                        onClick={async () => {
                          try {
                            await horarioService.eliminar(h.id);
                            await onReload();
                            notify('Bloque eliminado.');
                          } catch (err) {
                            notify(err instanceof Error ? err.message : 'Error', true);
                          }
                        }}
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <CalendarioHorarios horarios={horarios} notify={notify} />
    </>
  );
}
