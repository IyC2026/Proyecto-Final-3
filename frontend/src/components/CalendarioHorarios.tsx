import React, { useCallback, useEffect, useState } from 'react';
import { horarioService } from '../services/horarioService';
import { HorarioTrabajo, ReservaTurno } from '../types/domain';

interface Props {
  horarios: HorarioTrabajo[];
  esDeportista?: boolean;
  deportistaIdActual?: number;
  notify?: (msg: string, isError?: boolean) => void;
}

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function aMinutos(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function normalizarDia(dia: string): string {
  return dia
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function obtenerHoyIso(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

function obtenerLunesIso(fecha: Date): string {
  const d = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sumarDiasIso(fechaIso: string, dias: number): string {
  const [y, m, d] = fechaIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + dias);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function formatearDiaMes(fechaIso: string): string {
  const [, m, d] = fechaIso.split('-');
  return `${d}/${m}`;
}

export const CalendarioHorarios: React.FC<Props> = ({
  horarios,
  esDeportista = false,
  deportistaIdActual,
  notify,
}) => {
  const ahora = new Date();
  const hoyIso = obtenerHoyIso(ahora);
  const lunesActual = obtenerLunesIso(ahora);
  const lunesProxima = sumarDiasIso(lunesActual, 7);

  const [semanaSeleccionada, setSemanaSeleccionada] = useState<'actual' | 'proxima'>('actual');
  const [reservas, setReservas] = useState<ReservaTurno[]>([]);
  const [cargandoReserva, setCargandoReserva] = useState<number | null>(null);

  const semanaInicioActiva = semanaSeleccionada === 'actual' ? lunesActual : lunesProxima;

  const cargarReservas = useCallback(async () => {
    try {
      const lista = await horarioService.listarReservas();
      setReservas(lista);
    } catch {
      // Silencioso si todavía no hay sesión o no hay turnos
    }
  }, []);

  useEffect(() => {
    cargarReservas();
  }, [cargarReservas, horarios]);

  async function handlePedirTurno(horarioId: number) {
    setCargandoReserva(horarioId);
    try {
      await horarioService.pedirTurno(horarioId, semanaInicioActiva);
      await cargarReservas();
      notify?.('Turno pedido correctamente.');
    } catch (err) {
      notify?.(err instanceof Error ? err.message : 'No se pudo pedir el turno.', true);
    } finally {
      setCargandoReserva(null);
    }
  }

  async function handleCancelarTurno(reservaId: number, horarioId: number) {
    setCargandoReserva(horarioId);
    try {
      await horarioService.cancelarTurno(reservaId);
      await cargarReservas();
      notify?.('Turno cancelado.');
    } catch (err) {
      notify?.(err instanceof Error ? err.message : 'No se pudo cancelar el turno.', true);
    } finally {
      setCargandoReserva(null);
    }
  }

  const minutosInicio = horarios.length
    ? Math.min(...horarios.map((h) => aMinutos(h.horaInicio)))
    : 8 * 60;
  const minutosFin = horarios.length
    ? Math.max(...horarios.map((h) => aMinutos(h.horaFin)))
    : 20 * 60;

  const horaInicioGrid = Math.max(0, Math.min(7, Math.floor(minutosInicio / 60)));
  const horaFinGrid = Math.min(24, Math.max(21, Math.ceil(minutosFin / 60)));
  const totalHoras = Math.max(1, horaFinGrid - horaInicioGrid);
  const pxPorHora = 48;
  const altoTotal = totalHoras * pxPorHora;

  const horas = Array.from({ length: totalHoras + 1 }, (_, i) => horaInicioGrid + i);
  const reservasSemana = reservas.filter((r) => r.semanaInicio === semanaInicioActiva);

  const diasVisibles = DIAS.map((dia, idxDia) => ({
    dia,
    fechaIso: sumarDiasIso(semanaInicioActiva, idxDia),
  })).filter((item) => semanaSeleccionada === 'proxima' || item.fechaIso >= hoyIso);

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div>
          <h3 style={{ margin: 0 }}>Calendario Semanal de Turnos Disponibles</h3>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
            {esDeportista
              ? 'Elegí un turno disponible para esta semana o la próxima semana'
              : 'Turnos disponibles y pedidos por semana (Lunes a Domingo)'}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={semanaSeleccionada === 'actual' ? '' : 'secondary'}
            onClick={() => setSemanaSeleccionada('actual')}
          >
            Esta semana ({formatearDiaMes(hoyIso)} al{' '}
            {formatearDiaMes(sumarDiasIso(lunesActual, 6))})
          </button>
          <button
            type="button"
            className={semanaSeleccionada === 'proxima' ? '' : 'secondary'}
            onClick={() => setSemanaSeleccionada('proxima')}
          >
            Próxima semana ({formatearDiaMes(lunesProxima)} al{' '}
            {formatearDiaMes(sumarDiasIso(lunesProxima, 6))})
          </button>
        </div>
      </div>

      {horarios.length === 0 ? (
        <p style={{ color: '#64748b', marginBottom: 0 }}>
          No hay franjas horarias cargadas para mostrar en el calendario.
        </p>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: Math.max(460, 64 + diasVisibles.length * 108) }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `64px repeat(${diasVisibles.length}, minmax(104px, 1fr))`,
                  borderBottom: '1px solid rgba(148, 163, 184, 0.25)',
                  paddingBottom: 8,
                  marginBottom: 4,
                }}
              >
                <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>Hora</div>
                {diasVisibles.map(({ dia, fechaIso }) => {
                  const fechaDia = formatearDiaMes(fechaIso);
                  const cantidad = horarios.filter(
                    (h) => normalizarDia(h.diaSemana) === normalizarDia(dia),
                  ).length;
                  return (
                    <div
                      key={dia}
                      style={{
                        textAlign: 'center',
                        fontWeight: 700,
                        fontSize: 13,
                        color: cantidad > 0 ? '#e2e8f0' : '#64748b',
                      }}
                    >
                      {dia}
                      <div style={{ fontSize: 11, fontWeight: 500, color: '#94a3b8' }}>
                        {fechaDia}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `64px repeat(${diasVisibles.length}, minmax(104px, 1fr))`,
                  position: 'relative',
                  height: altoTotal,
                }}
              >
                <div style={{ position: 'relative', height: altoTotal }}>
                  {horas.map((h, idx) => (
                    <div
                      key={h}
                      style={{
                        position: 'absolute',
                        top: idx * pxPorHora - 7,
                        left: 0,
                        fontSize: 11,
                        color: '#94a3b8',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {String(h).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>

                {diasVisibles.map(({ dia }) => {
                  const bloquesDia = horarios.filter(
                    (h) => normalizarDia(h.diaSemana) === normalizarDia(dia),
                  );
                  return (
                    <div
                      key={dia}
                      style={{
                        position: 'relative',
                        height: altoTotal,
                        borderLeft: '1px solid rgba(148, 163, 184, 0.14)',
                      }}
                    >
                      {horas.slice(0, -1).map((h, idx) => (
                        <div
                          key={h}
                          style={{
                            position: 'absolute',
                            top: idx * pxPorHora,
                            left: 0,
                            right: 0,
                            height: pxPorHora,
                            borderTop: '1px dashed rgba(148, 163, 184, 0.12)',
                          }}
                        />
                      ))}

                      {bloquesDia.map((b) => {
                        const iniMin = aMinutos(b.horaInicio);
                        const finMin = aMinutos(b.horaFin);
                        const topPx = ((iniMin - horaInicioGrid * 60) / 60) * pxPorHora;
                        const heightPx = Math.max(54, ((finMin - iniMin) / 60) * pxPorHora - 2);

                        const reservasBloque = reservasSemana.filter((r) => r.horarioId === b.id);
                        const miReserva = esDeportista
                          ? reservasBloque.find(
                              (r) => !deportistaIdActual || r.deportistaId === deportistaIdActual,
                            )
                          : undefined;

                        const pedido = Boolean(miReserva);

                        return (
                          <div
                            key={b.id}
                            title={`${b.diaSemana}: ${b.horaInicio} - ${b.horaFin}${b.notas ? ` (${b.notas})` : ''}`}
                            style={{
                              position: 'absolute',
                              top: Math.max(0, topPx),
                              left: 4,
                              right: 4,
                              height: heightPx,
                              background: pedido
                                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.28), rgba(5, 150, 105, 0.2))'
                                : 'linear-gradient(135deg, rgba(37, 99, 235, 0.30), rgba(14, 165, 233, 0.20))',
                              border: pedido
                                ? '1px solid rgba(16, 185, 129, 0.6)'
                                : '1px solid rgba(59, 130, 246, 0.55)',
                              borderLeft: pedido ? '4px solid #10b981' : '4px solid #3b82f6',
                              borderRadius: 8,
                              padding: '5px 7px',
                              overflow: 'hidden',
                              boxSizing: 'border-box',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  fontSize: 11,
                                  fontWeight: 700,
                                  color: pedido ? '#d1fae5' : '#dbeafe',
                                  lineHeight: 1.2,
                                }}
                              >
                                {b.horaInicio} – {b.horaFin}
                              </div>
                              {b.notas && (
                                <div
                                  style={{
                                    fontSize: 11,
                                    color: pedido ? '#a7f3d0' : '#bfdbfe',
                                    marginTop: 2,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {b.notas}
                                </div>
                              )}
                            </div>

                            {esDeportista ? (
                              <div style={{ marginTop: 4 }}>
                                {miReserva ? (
                                  <button
                                    type="button"
                                    className="danger"
                                    disabled={cargandoReserva === b.id}
                                    onClick={() => handleCancelarTurno(miReserva.id, b.id)}
                                    style={{
                                      padding: '2px 7px',
                                      fontSize: 11,
                                      width: '100%',
                                    }}
                                  >
                                    ✓ Pedido (Cancelar)
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={cargandoReserva === b.id}
                                    onClick={() => handlePedirTurno(b.id)}
                                    style={{
                                      padding: '2px 7px',
                                      fontSize: 11,
                                      width: '100%',
                                    }}
                                  >
                                    Pedir turno
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div
                                style={{
                                  fontSize: 11,
                                  color: reservasBloque.length > 0 ? '#a7f3d0' : '#94a3b8',
                                  fontWeight: reservasBloque.length > 0 ? 600 : 400,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {reservasBloque.length > 0
                                  ? `${reservasBloque.length} pedido(s): ${reservasBloque.map((r) => r.deportistaNombre).join(', ')}`
                                  : 'Disponible'}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              borderTop: '1px solid rgba(148, 163, 184, 0.2)',
              paddingTop: 12,
            }}
          >
            <h4 style={{ margin: '0 0 8px 0' }}>
              {esDeportista
                ? 'Mis turnos pedidos'
                : `Turnos pedidos — ${semanaSeleccionada === 'actual' ? 'Esta semana' : 'Próxima semana'}`}
            </h4>
            {(esDeportista ? reservas : reservasSemana).length === 0 ? (
              <p style={{ color: '#64748b', margin: 0, fontSize: 13 }}>
                No hay turnos pedidos todavía.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Semana</th>
                    <th>Día y franja</th>
                    {!esDeportista && <th>Deportista</th>}
                    <th>Notas</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {(esDeportista ? reservas : reservasSemana).map((r) => {
                    const h = horarios.find((x) => x.id === r.horarioId);
                    const etiquetaSemana =
                      r.semanaInicio === lunesActual
                        ? `Esta semana (${formatearDiaMes(r.semanaInicio)})`
                        : r.semanaInicio === lunesProxima
                          ? `Próxima semana (${formatearDiaMes(r.semanaInicio)})`
                          : formatearDiaMes(r.semanaInicio);
                    return (
                      <tr key={r.id}>
                        <td>{etiquetaSemana}</td>
                        <td>
                          <strong>
                            {h
                              ? `${h.diaSemana} ${h.horaInicio} - ${h.horaFin}`
                              : `Turno #${r.horarioId}`}
                          </strong>
                        </td>
                        {!esDeportista && <td>{r.deportistaNombre}</td>}
                        <td>{h?.notas || '-'}</td>
                        <td>
                          <button
                            type="button"
                            className="danger"
                            disabled={cargandoReserva === r.horarioId}
                            onClick={() => handleCancelarTurno(r.id, r.horarioId)}
                          >
                            Cancelar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
};
