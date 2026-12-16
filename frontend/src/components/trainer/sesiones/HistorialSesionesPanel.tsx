import { useEffect, useState } from 'react';
import type { EntrenamientoRealizado } from '../../../types/domain';
import type { AgrupacionHistorial } from '../../../utils/historialGrouping';
import { HistorialRegistrosPorDia } from '../../HistorialRegistrosPorDia';
import { Pagination } from '../../Pagination';
import { useGroupedHistoryPagination } from '../../../hooks/useGroupedHistoryPagination';

interface Props {
  deportistaId: number;
  historial: EntrenamientoRealizado[];
}

const HISTORY_PAGE_SIZE = 3;

export function HistorialSesionesPanel({ deportistaId, historial }: Props) {
  const [agrupacion, setAgrupacion] = useState<AgrupacionHistorial>('semana');
  const { visibleGroups, sessionsPerGroup, totalItems, pagination } = useGroupedHistoryPagination(
    historial,
    agrupacion,
    HISTORY_PAGE_SIZE,
  );
  const { currentPage, totalPages, setPage } = pagination;

  useEffect(() => {
    setPage(1);
  }, [deportistaId, historial, setPage]);

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <h3 style={{ margin: 0 }}>Historial de Sesiones Registradas ({historial.length})</h3>
        <select
          style={{ marginBottom: 0, width: 190 }}
          value={agrupacion}
          onChange={(e) => {
            setAgrupacion(e.target.value as AgrupacionHistorial);
            setPage(1);
          }}
        >
          <option value="semana">Agrupar por semana</option>
          <option value="mes">Agrupar por mes</option>
          <option value="anio">Agrupar por año</option>
          <option value="ninguna">Sin agrupar</option>
        </select>
      </div>

      {!deportistaId ? (
        <p style={{ color: '#64748b' }}>Seleccioná un deportista para consultar su historial.</p>
      ) : historial.length === 0 ? (
        <p style={{ color: '#64748b' }}>
          Todavía no hay sesiones registradas para este deportista.
        </p>
      ) : (
        visibleGroups.map((grupo) => (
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
                <span>{sessionsPerGroup.get(grupo.key) ?? grupo.sesiones.length} sesión(es)</span>
              </div>
            )}
            {grupo.sesiones.map((sesion) => (
              <div
                key={sesion.id}
                style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 12 }}
              >
                <div>
                  <strong>{new Date(sesion.fecha).toLocaleDateString()}</strong>{' '}
                  <small style={{ color: '#64748b' }}>
                    (
                    {new Date(sesion.fecha).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    )
                  </small>{' '}
                  — {sesion.rutinaNombre || 'Sesión libre'}
                </div>
                {sesion.observaciones && (
                  <p style={{ margin: '4px 0', color: '#475569', fontSize: 13 }}>
                    {sesion.observaciones}
                  </p>
                )}
                <HistorialRegistrosPorDia registros={sesion.registros} />
              </div>
            ))}
          </div>
        ))
      )}
      {deportistaId && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={HISTORY_PAGE_SIZE}
          ariaLabel="Paginación del historial de sesiones"
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
