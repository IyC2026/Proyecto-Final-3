import { FormEvent, useEffect, useState } from 'react';
import { ejercicioService } from '../../services/ejercicioService';
import { CategoriaEjercicio, Ejercicio } from '../../types/domain';
import { CategoriasEjercicioPanel } from './ejercicios/CategoriasEjercicioPanel';
import { EjercicioCatalogo } from './ejercicios/EjercicioCatalogo';

interface Props {
  ejercicios: Ejercicio[];
  categorias: CategoriaEjercicio[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function EjerciciosTab({ ejercicios, categorias, onReload, notify }: Props) {
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState<string>('');
  const [descripcion, setDescripcion] = useState('');

  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [verCatEliminadas, setVerCatEliminadas] = useState(false);
  const [todasCategorias, setTodasCategorias] = useState<CategoriaEjercicio[]>(categorias);

  const [verEjEliminados, setVerEjEliminados] = useState(false);
  const [todosEjercicios, setTodosEjercicios] = useState<Ejercicio[]>(ejercicios);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editGrupo, setEditGrupo] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (!grupo && categorias.length > 0) {
      setGrupo(categorias[0].nombre);
    } else if (grupo && categorias.length > 0 && !categorias.some((c) => c.nombre === grupo)) {
      setGrupo(categorias[0].nombre);
    }
  }, [categorias, grupo]);

  useEffect(() => {
    if (verCatEliminadas) {
      ejercicioService
        .listarCategorias(true)
        .then(setTodasCategorias)
        .catch(() => {});
    } else {
      setTodasCategorias(categorias);
    }
  }, [verCatEliminadas, categorias]);

  useEffect(() => {
    if (verEjEliminados) {
      ejercicioService
        .listar(true)
        .then(setTodosEjercicios)
        .catch(() => {});
    } else {
      setTodosEjercicios(ejercicios);
    }
  }, [verEjEliminados, ejercicios]);

  const listaEjerciciosBase = verEjEliminados ? todosEjercicios : ejercicios;
  const listaCategoriasBase = verCatEliminadas ? todasCategorias : categorias;

  async function handleCreateCategoria(e: FormEvent) {
    e.preventDefault();
    try {
      const creada = await ejercicioService.crearCategoria(nuevaCategoria);
      setNuevaCategoria('');
      await onReload();
      setGrupo(creada.nombre);
      notify(`Categoría "${creada.nombre}" disponible en el desplegable.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al crear categoría.', true);
    }
  }

  async function handleDeleteCategoria(cat: CategoriaEjercicio) {
    try {
      await ejercicioService.eliminarCategoria(cat.id);
      await onReload();
      notify(`Categoría "${cat.nombre}" dada de baja (soft delete).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al eliminar categoría.', true);
    }
  }

  async function handleReactivarCategoria(cat: CategoriaEjercicio) {
    try {
      await ejercicioService.reactivarCategoria(cat.id);
      await onReload();
      notify(`Categoría "${cat.nombre}" reactivada.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar categoría.', true);
    }
  }

  async function handleCreateEjercicio(e: FormEvent) {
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

  async function handleDeleteEjercicio(ej: Ejercicio) {
    try {
      await ejercicioService.eliminar(ej.id);
      await onReload();
      notify(`Ejercicio "${ej.nombre}" eliminado del catálogo (soft delete).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al eliminar ejercicio.', true);
    }
  }

  async function handleReactivarEjercicio(ej: Ejercicio) {
    try {
      await ejercicioService.reactivar(ej.id);
      await onReload();
      notify(`Ejercicio "${ej.nombre}" reactivado.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar ejercicio.', true);
    }
  }

  return (
    <div className="grid">
      <div>
        <div className="card">
          <h3>Nuevo Ejercicio</h3>
          <form onSubmit={handleCreateEjercicio}>
            <label>Nombre</label>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />

            <label>Categoría / Grupo Muscular</label>
            <select value={grupo} onChange={(e) => setGrupo(e.target.value)} required>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.nombre}>
                  {cat.nombre}
                </option>
              ))}
            </select>

            <label>Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
            />
            <button type="submit" disabled={categorias.length === 0}>
              Crear ejercicio
            </button>
          </form>
        </div>

        <CategoriasEjercicioPanel
          categorias={listaCategoriasBase}
          verEliminadas={verCatEliminadas}
          nuevaCategoria={nuevaCategoria}
          onVerEliminadasChange={setVerCatEliminadas}
          onNuevaCategoriaChange={setNuevaCategoria}
          onSubmit={handleCreateCategoria}
          onEliminar={handleDeleteCategoria}
          onReactivar={handleReactivarCategoria}
        />
      </div>

      <EjercicioCatalogo
        ejercicios={listaEjerciciosBase}
        categorias={categorias}
        verEliminados={verEjEliminados}
        onVerEliminadosChange={setVerEjEliminados}
        editor={{
          id: editingId,
          nombre: editNombre,
          grupo: editGrupo,
          descripcion: editDesc,
          onStart: (ejercicio) => {
            setEditingId(ejercicio.id);
            setEditNombre(ejercicio.nombre);
            setEditGrupo(ejercicio.grupoMuscular);
            setEditDesc(ejercicio.descripcion);
          },
          onNombreChange: setEditNombre,
          onGrupoChange: setEditGrupo,
          onDescripcionChange: setEditDesc,
          onSave: handleSaveEdit,
          onCancel: () => setEditingId(null),
        }}
        onEliminar={handleDeleteEjercicio}
        onReactivar={handleReactivarEjercicio}
      />
    </div>
  );
}
