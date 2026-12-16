import { Pagination } from '../../Pagination';
import { usePagination } from '../../../hooks/usePagination';
import type { Deportista } from '../../../types/domain';

interface Props {
  deportistas: Deportista[];
  loading: boolean;
  onCongelar: (deportista: Deportista) => void;
  onReactivar: (deportista: Deportista) => void;
}

const ATHLETES_PER_PAGE = 5;

export function CuentasDeportistasPanel({ deportistas, loading, onCongelar, onReactivar }: Props) {
  const pagination = usePagination(deportistas, ATHLETES_PER_PAGE);

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Cuentas de Deportistas del Entrenador</h3>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
        Podés congelar/pausar de forma individual la cuenta de cualquier deportista (por ejemplo,
        ante un problema o solicitud del entrenador) sin perder su historial.
      </p>

      {loading ? (
        <p style={{ color: '#64748b' }}>Cargando...</p>
      ) : deportistas.length === 0 ? (
        <p style={{ color: '#64748b' }}>No hay deportistas registrados.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Deportista</th>
              <th>Email</th>
              <th>Objetivo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pagination.items.map((deportista) => (
              <tr key={deportista.id}>
                <td>
                  <strong>{deportista.nombre}</strong>
                </td>
                <td>{deportista.email}</td>
                <td>{deportista.objetivo || '-'}</td>
                <td>
                  <span className={`badge ${deportista.activo ? '' : 'inactive'}`}>
                    {deportista.activo ? 'Activo' : 'Congelado / Pausado'}
                  </span>
                </td>
                <td>
                  {deportista.activo ? (
                    <button type="button" className="danger" onClick={() => onCongelar(deportista)}>
                      Congelar cuenta
                    </button>
                  ) : (
                    <button type="button" onClick={() => onReactivar(deportista)}>
                      Reactivar cuenta
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!loading && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={deportistas.length}
          pageSize={ATHLETES_PER_PAGE}
          ariaLabel="Paginación de cuentas de deportistas"
          onPageChange={pagination.setPage}
        />
      )}
    </div>
  );
}
