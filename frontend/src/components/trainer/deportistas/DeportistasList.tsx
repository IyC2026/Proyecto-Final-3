import { Pagination } from '../../Pagination';
import { usePagination } from '../../../hooks/usePagination';
import type { Deportista } from '../../../types/domain';

interface EditState {
  id: number | null;
  nombre: string;
  objetivo: string;
  onIniciar: (deportista: Deportista) => void;
  onNombreChange: (nombre: string) => void;
  onObjetivoChange: (objetivo: string) => void;
  onGuardar: (id: number) => void;
  onCancelar: () => void;
}

interface PasswordState {
  id: number | null;
  valor: string;
  onIniciar: (id: number) => void;
  onChange: (password: string) => void;
  onGuardar: (id: number) => void;
  onCancelar: () => void;
}

interface Props {
  deportistas: Deportista[];
  incluirInactivos: boolean;
  onToggleInactivos: (incluir: boolean) => void;
  edicion: EditState;
  cambioPassword: PasswordState;
  onDesvincular: (deportista: Deportista) => void;
  onReactivar: (deportista: Deportista) => void;
}

const PAGE_SIZE = 3;

export function DeportistasList({
  deportistas,
  incluirInactivos,
  onToggleInactivos,
  edicion,
  cambioPassword,
  onDesvincular,
  onReactivar,
}: Props) {
  const pagination = usePagination(deportistas, PAGE_SIZE);

  return (
    <div className={`card ${pagination.totalPages > 1 ? 'paginated-list-card' : ''}`}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0 }}>Mis Deportistas</h3>
        <label
          style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
        >
          <input
            type="checkbox"
            style={{ width: 'auto', margin: 0 }}
            checked={incluirInactivos}
            onChange={(e) => {
              pagination.setPage(1);
              onToggleInactivos(e.target.checked);
            }}
          />
          Ver desvinculados (R16)
        </label>
      </div>

      {deportistas.length === 0 ? (
        <p style={{ color: '#64748b' }}>No hay deportistas registrados.</p>
      ) : (
        <div className="paginated-table-container">
          <table className="athlete-table">
            <thead>
              <tr>
                <th>Deportista</th>
                <th>Objetivo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagination.items.map((deportista) => (
                <tr key={deportista.id}>
                  <td data-label="Deportista">
                    {edicion.id === deportista.id ? (
                      <input
                        value={edicion.nombre}
                        onChange={(e) => edicion.onNombreChange(e.target.value)}
                        style={{ marginBottom: 0 }}
                      />
                    ) : (
                      <>
                        <strong>{deportista.nombre}</strong>
                        <br />
                        <small style={{ color: '#64748b' }}>{deportista.email}</small>
                      </>
                    )}
                  </td>
                  <td data-label="Objetivo">
                    {edicion.id === deportista.id ? (
                      <input
                        value={edicion.objetivo}
                        onChange={(e) => edicion.onObjetivoChange(e.target.value)}
                        style={{ marginBottom: 0 }}
                      />
                    ) : (
                      deportista.objetivo
                    )}
                  </td>
                  <td data-label="Estado">
                    <span className={`badge ${deportista.activo ? '' : 'inactive'}`}>
                      {deportista.activo ? 'Activo' : 'Desvinculado'}
                    </span>
                  </td>
                  <td data-label="Acciones" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {edicion.id === deportista.id ? (
                      <>
                        <button type="button" onClick={() => edicion.onGuardar(deportista.id)}>
                          Guardar
                        </button>
                        <button type="button" className="secondary" onClick={edicion.onCancelar}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => edicion.onIniciar(deportista)}
                        >
                          Editar
                        </button>
                        {cambioPassword.id === deportista.id ? (
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                            <input
                              type="text"
                              value={cambioPassword.valor}
                              onChange={(e) => cambioPassword.onChange(e.target.value)}
                              placeholder="Nueva clave (mín. 6)"
                              minLength={6}
                              style={{ marginBottom: 0, width: 150 }}
                            />
                            <button
                              type="button"
                              onClick={() => cambioPassword.onGuardar(deportista.id)}
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              className="secondary"
                              onClick={cambioPassword.onCancelar}
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => cambioPassword.onIniciar(deportista.id)}
                          >
                            Contraseña
                          </button>
                        )}
                        {deportista.activo ? (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => onDesvincular(deportista)}
                          >
                            Pausar / Desvincular
                          </button>
                        ) : (
                          <button type="button" onClick={() => onReactivar(deportista)}>
                            Reactivar acceso
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={deportistas.length}
        pageSize={PAGE_SIZE}
        ariaLabel="Paginación de deportistas"
        onPageChange={pagination.setPage}
      />
    </div>
  );
}
