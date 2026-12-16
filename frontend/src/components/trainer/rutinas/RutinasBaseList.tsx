import { useState } from 'react';
import type { Rutina } from '../../../types/domain';
import { Pagination } from '../../Pagination';
import { RutinaTablaPorDias } from '../../RutinaTablaPorDias';
import { usePagination } from '../../../hooks/usePagination';

interface Props {
  rutinas: Rutina[];
  mostrarEliminadas: boolean;
  onMostrarEliminadasChange: (mostrar: boolean) => void;
  onEditar: (rutina: Rutina) => void;
  onEliminar: (rutina: Rutina) => void;
  onReactivar: (rutina: Rutina) => void;
}

const ROUTINES_PER_PAGE = 3;

export function RutinasBaseList({
  rutinas,
  mostrarEliminadas,
  onMostrarEliminadasChange,
  onEditar,
  onEliminar,
  onReactivar,
}: Props) {
  const pagination = usePagination(rutinas, ROUTINES_PER_PAGE);
  const [rutinasExpandidas, setRutinasExpandidas] = useState<Record<number, boolean>>({});

  const toggleRutina = (id: number) => {
    setRutinasExpandidas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0 }}>Rutinas Base existentes</h3>
        <label
          style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
        >
          <input
            type="checkbox"
            style={{ width: 'auto', margin: 0 }}
            checked={mostrarEliminadas}
            onChange={(e) => {
              pagination.setPage(1);
              onMostrarEliminadasChange(e.target.checked);
            }}
          />
          Ver eliminadas
        </label>
      </div>

      {rutinas.length === 0 ? (
        <p style={{ color: '#64748b' }}>No hay rutinas base creadas.</p>
      ) : (
        pagination.items.map((rutina) => {
          const expandida = !!rutinasExpandidas[rutina.id];
          return (
            <div
              key={rutina.id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                padding: 14,
                marginBottom: 10,
                opacity: rutina.activo ? 1 : 0.65,
              }}
            >
              <div
                onClick={() => toggleRutina(rutina.id)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 13, color: '#64748b', width: 14 }}>
                    {expandida ? '▼' : '▶'}
                  </span>
                  <div>
                    <strong style={{ fontSize: 16 }}>{rutina.nombre}</strong>{' '}
                    <span className="badge">{rutina.ejercicios.length} ej.</span>
                    {!rutina.activo && (
                      <>
                        {' '}
                        <span className="badge inactive">Eliminada</span>
                      </>
                    )}
                    {rutina.descripcion && (
                      <div style={{ fontSize: 13, color: '#64748b' }}>{rutina.descripcion}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                  {rutina.activo ? (
                    <>
                      <button type="button" className="secondary" onClick={() => onEditar(rutina)}>
                        Editar base
                      </button>
                      <button type="button" className="danger" onClick={() => onEliminar(rutina)}>
                        Eliminar
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => onReactivar(rutina)}>
                      Reactivar
                    </button>
                  )}
                </div>
              </div>

              {expandida && (
                <div style={{ marginTop: 12 }}>
                  <RutinaTablaPorDias ejercicios={rutina.ejercicios} />
                </div>
              )}
            </div>
          );
        })
      )}
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={rutinas.length}
        pageSize={ROUTINES_PER_PAGE}
        ariaLabel="Paginación de rutinas base"
        onPageChange={pagination.setPage}
      />
    </div>
  );
}
