import { FormEvent, useState } from 'react';
import { ejercicioService } from '../../services/ejercicioService';
import { Ejercicio } from '../../types/domain';

interface Props {
  ejercicios: Ejercicio[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function EjerciciosTab({ ejercicios, onReload, notify }: Props) {
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState('Piernas');
  const [descripcion, setDescripcion] = useState('');
  const [filtro, setFiltro] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editGrupo, setEditGrupo] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const filtrados = ejercicios.filter(
    (e) =>
      e.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
      e.grupoMuscular.toLowerCase().includes(filtro.toLowerCase()),
  );

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await ejercicioService.crear(nombre, descripcion, grupo);
      setNombre('');
      setDescripcion('');
      await onReload();
      notify('Ejercicio agregado al catálogo.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al crear ejercicio.', true);
    }
  }

  async function handleSaveEdit(id: number) {
    try {
      await ejercicioService.actualizar(id, editNombre, editDesc, editGrupo);
      setEditingId(null);
      await onReload();
      notify('Ejercicio actualizado.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al editar ejercicio.', true);
    }
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Nuevo Ejercicio</h3>
        <form onSubmit={handleCreate}>
          <label>Nombre</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          <label>Grupo Muscular</label>
          <input value={grupo} onChange={(e) => setGrupo(e.target.value)} required />
          <label>Descripción</label>
          <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} />
          <button type="submit">Crear ejercicio</button>
        </form>
      </div>

      <div className="card">
        <h3>Catálogo de Ejercicios</h3>
        <input
          placeholder="Buscar por nombre o grupo muscular..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Grupo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((ej) => (
              <tr key={ej.id}>
                <td>
                  {editingId === ej.id ? (
                    <>
                      <input
                        value={editNombre}
                        onChange={(e) => setEditNombre(e.target.value)}
                        style={{ marginBottom: 4 }}
                      />
                      <input
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Descripción"
                        style={{ marginBottom: 0 }}
                      />
                    </>
                  ) : (
                    <>
                      <strong>{ej.nombre}</strong>
                      {ej.descripcion && (
                        <>
                          <br />
                          <small style={{ color: '#64748b' }}>{ej.descripcion}</small>
                        </>
                      )}
                    </>
                  )}
                </td>
                <td>
                  {editingId === ej.id ? (
                    <input
                      value={editGrupo}
                      onChange={(e) => setEditGrupo(e.target.value)}
                      style={{ marginBottom: 0 }}
                    />
                  ) : (
                    <span className="badge">{ej.grupoMuscular}</span>
                  )}
                </td>
                <td>
                  {editingId === ej.id ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" onClick={() => handleSaveEdit(ej.id)}>
                        Guardar
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        setEditingId(ej.id);
                        setEditNombre(ej.nombre);
                        setEditGrupo(ej.grupoMuscular);
                        setEditDesc(ej.descripcion);
                      }}
                    >
                      Editar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
