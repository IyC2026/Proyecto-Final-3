import { FormEvent, useEffect, useState } from 'react';
import { rutinaService } from '../../services/rutinaService';
import {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EjercicioPlanificadoInput,
  Rutina,
} from '../../types/domain';
import { AsociarRutinaForm } from './rutinas/AsociarRutinaForm';
import { RutinasAsignadasPanel } from './rutinas/RutinasAsignadasPanel';
import { RutinaBaseForm } from './rutinas/RutinaBaseForm';
import { RutinasBaseList } from './rutinas/RutinasBaseList';
import { normalizarDia } from './rutinas/rutinaForm.utils';

interface Props {
  rutinas: Rutina[];
  ejercicios: Ejercicio[];
  deportistas: Deportista[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function RutinasTab({ rutinas, ejercicios, deportistas, onReload, notify }: Props) {
  const deportistasActivos = deportistas.filter((a) => a.activo);
  const rutinasActivas = rutinas.filter((r) => r.activo);
  const defaultEjId = ejercicios[0]?.id ?? 1;

  const [verEliminadas, setVerEliminadas] = useState(false);
  const [todasRutinas, setTodasRutinas] = useState<Rutina[]>(rutinas);
  const rutinasBase = verEliminadas ? todasRutinas : rutinasActivas;

  const [editingRutinaId, setEditingRutinaId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [filas, setFilas] = useState<EjercicioPlanificadoInput[]>([
    {
      ejercicioId: defaultEjId,
      dia: 'Día 1',
      series: 4,
      repeticiones: 8,
      cargaObjetivo: 50,
      unidadCarga: 'kg',
      orden: 1,
    },
  ]);

  const [asignarRutinaId, setAsignarRutinaId] = useState<number>(0);
  const [asignarDeportistaId, setAsignarDeportistaId] = useState<number>(0);

  // Asignaciones por deportista (activas + historial de desasociadas)
  const [asigDeportistaId, setAsigDeportistaId] = useState<number>(0);
  const [asignaciones, setAsignaciones] = useState<AdaptacionIndividual[]>([]);

  // Editor de adaptación sobre una rutina ya asignada
  const [editingAsigId, setEditingAsigId] = useState<number | null>(null);
  const [editAsigNotas, setEditAsigNotas] = useState('');
  const [editAsigFilas, setEditAsigFilas] = useState<EjercicioPlanificadoInput[]>([]);

  useEffect(() => {
    if (verEliminadas) {
      rutinaService
        .listar(true)
        .then(setTodasRutinas)
        .catch(() => {});
    } else {
      setTodasRutinas(rutinas);
    }
  }, [verEliminadas, rutinas]);

  const cargarAsignaciones = (depId: number) => {
    if (!depId) return;
    rutinaService
      .listarPorDeportista(depId, true)
      .then(setAsignaciones)
      .catch(() => {});
  };

  useEffect(() => {
    cargarAsignaciones(asigDeportistaId);
    setEditingAsigId(null);
  }, [asigDeportistaId]);

  function recalcularOrdenPorDia(lista: EjercicioPlanificadoInput[]): EjercicioPlanificadoInput[] {
    const contador = new Map<string, number>();
    return lista.map((f) => {
      const dia = f.dia || 'Día 1';
      const next = (contador.get(dia) ?? 0) + 1;
      contador.set(dia, next);
      return { ...f, dia, orden: next };
    });
  }

  function agregarFila(diaPreset?: string) {
    const ultimoDia = diaPreset || normalizarDia(filas[filas.length - 1]?.dia);
    setFilas((prev) =>
      recalcularOrdenPorDia([
        ...prev,
        {
          ejercicioId: defaultEjId,
          dia: ultimoDia,
          series: 3,
          repeticiones: 10,
          cargaObjetivo: 20,
          unidadCarga: 'kg',
          orden: 1,
        },
      ]),
    );
  }

  function actualizarFila(idx: number, patch: Partial<EjercicioPlanificadoInput>) {
    setFilas((prev) => {
      const next = prev.map((f, i) => (i === idx ? { ...f, ...patch } : f));
      return patch.dia !== undefined ? recalcularOrdenPorDia(next) : next;
    });
  }

  function quitarFila(idx: number) {
    setFilas((prev) => recalcularOrdenPorDia(prev.filter((_, i) => i !== idx)));
  }

  function iniciarEdicionRutina(r: Rutina) {
    setEditingRutinaId(r.id);
    setNombre(r.nombre);
    setDescripcion(r.descripcion);
    setFilas(
      r.ejercicios.map((e) => ({
        ejercicioId: e.ejercicioId,
        dia: normalizarDia(e.dia),
        series: e.series,
        repeticiones: e.repeticiones,
        cargaObjetivo: e.cargaObjetivo,
        unidadCarga: e.unidadCarga,
        orden: e.orden,
      })),
    );
  }

  async function handleGuardarRutina(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingRutinaId) {
        await rutinaService.actualizar(editingRutinaId, { nombre, descripcion, ejercicios: filas });
        notify('Rutina base actualizada (el historial pasado permanece intacto).');
      } else {
        await rutinaService.crear({ nombre, descripcion, ejercicios: filas });
        notify('Rutina base creada correctamente.');
      }
      setEditingRutinaId(null);
      setNombre('');
      setDescripcion('');
      setFilas([
        {
          ejercicioId: defaultEjId,
          dia: 'Día 1',
          series: 4,
          repeticiones: 8,
          cargaObjetivo: 50,
          unidadCarga: 'kg',
          orden: 1,
        },
      ]);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar rutina.', true);
    }
  }

  async function handleEliminarRutina(rutina: Rutina) {
    try {
      await rutinaService.eliminar(rutina.id);
      await onReload();
      notify(`Rutina "${rutina.nombre}" eliminada (el historial pasado se conserva — R13).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al eliminar rutina.', true);
    }
  }

  async function handleReactivarRutina(rutina: Rutina) {
    try {
      await rutinaService.reactivar(rutina.id);
      await onReload();
      notify(`Rutina "${rutina.nombre}" reactivada.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar rutina.', true);
    }
  }

  async function handleAsociarRutina(e: FormEvent) {
    e.preventDefault();
    if (!asignarRutinaId || !asignarDeportistaId) {
      notify('Seleccioná una rutina base y un deportista activo.', true);
      return;
    }
    try {
      await rutinaService.adaptar(asignarRutinaId, asignarDeportistaId, '');
      if (asignarDeportistaId === asigDeportistaId) {
        cargarAsignaciones(asigDeportistaId);
      } else {
        setAsigDeportistaId(asignarDeportistaId);
      }
      notify('Rutina asociada al deportista. Podés adaptarla abajo en Rutinas Asignadas.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al asociar rutina.', true);
    }
  }

  function iniciarEdicionAsignacion(a: AdaptacionIndividual) {
    const ordenados = [...a.ejercicios].sort((x, y) => {
      const cmpDia = (x.dia || 'Día 1').localeCompare(y.dia || 'Día 1', 'es', { numeric: true });
      return cmpDia !== 0 ? cmpDia : x.orden - y.orden;
    });
    setEditingAsigId(a.id);
    setEditAsigNotas(a.notas || '');
    setEditAsigFilas(
      ordenados.map((e) => ({
        ejercicioId: e.ejercicioId,
        dia: e.dia || 'Día 1',
        series: e.series,
        repeticiones: e.repeticiones,
        cargaObjetivo: e.cargaObjetivo,
        unidadCarga: e.unidadCarga,
        orden: e.orden,
        nota: e.nota || '',
      })),
    );
  }

  function actualizarFilaAdaptacion(index: number, patch: Partial<EjercicioPlanificadoInput>) {
    setEditAsigFilas((prev) => {
      const next = prev.map((fila, i) => (i === index ? { ...fila, ...patch } : fila));
      return patch.dia !== undefined ? recalcularOrdenPorDia(next) : next;
    });
  }

  function agregarEjercicioAdaptacion() {
    const ultimoDia = normalizarDia(editAsigFilas[editAsigFilas.length - 1]?.dia);
    setEditAsigFilas((prev) =>
      recalcularOrdenPorDia([
        ...prev,
        {
          ejercicioId: defaultEjId,
          dia: ultimoDia,
          series: 3,
          repeticiones: 10,
          cargaObjetivo: 20,
          unidadCarga: 'kg',
          orden: 1,
          nota: '',
        },
      ]),
    );
  }

  function quitarEjercicioAdaptacion(index: number) {
    setEditAsigFilas((prev) => recalcularOrdenPorDia(prev.filter((_, i) => i !== index)));
  }

  async function handleGuardarAdaptacion(e: FormEvent, adaptacionId: number) {
    e.preventDefault();
    try {
      await rutinaService.actualizarAdaptacion(adaptacionId, editAsigNotas, editAsigFilas);
      setEditingAsigId(null);
      cargarAsignaciones(asigDeportistaId);
      notify('Adaptación guardada sin modificar la rutina base ni a otros deportistas (R8, R10).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar adaptación.', true);
    }
  }

  async function handleDesasignarAdaptacion(adaptacion: AdaptacionIndividual) {
    try {
      await rutinaService.desasignarAdaptacion(adaptacion.id);
      if (editingAsigId === adaptacion.id) setEditingAsigId(null);
      cargarAsignaciones(asigDeportistaId);
      notify(`Rutina "${adaptacion.rutinaNombre}" desasociada del deportista.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error', true);
    }
  }

  async function handleReasignarAdaptacion(adaptacion: AdaptacionIndividual) {
    try {
      await rutinaService.reasignarAdaptacion(adaptacion.id);
      cargarAsignaciones(asigDeportistaId);
      notify(`Rutina "${adaptacion.rutinaNombre}" vuelta a asociar.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error', true);
    }
  }

  return (
    <div>
      <div>
        <RutinaBaseForm
          editingRutinaId={editingRutinaId}
          nombre={nombre}
          descripcion={descripcion}
          filas={filas}
          ejercicios={ejercicios}
          onNombreChange={setNombre}
          onDescripcionChange={setDescripcion}
          onSubmit={handleGuardarRutina}
          onAgregarFila={() => agregarFila()}
          onActualizarFila={actualizarFila}
          onQuitarFila={quitarFila}
          onCancelar={() => {
            setEditingRutinaId(null);
            setNombre('');
            setDescripcion('');
          }}
        />

        <AsociarRutinaForm
          rutinas={rutinasActivas}
          deportistas={deportistasActivos}
          rutinaId={asignarRutinaId}
          deportistaId={asignarDeportistaId}
          onRutinaChange={setAsignarRutinaId}
          onDeportistaChange={setAsignarDeportistaId}
          onSubmit={handleAsociarRutina}
        />
      </div>

      <RutinasAsignadasPanel
        deportistas={deportistas}
        deportistaId={asigDeportistaId}
        asignaciones={asignaciones}
        onDeportistaChange={(id) => {
          setAsigDeportistaId(id);
          setAsignaciones([]);
        }}
        onEditar={iniciarEdicionAsignacion}
        onDesasignar={handleDesasignarAdaptacion}
        onReasignar={handleReasignarAdaptacion}
        editor={{
          editingId: editingAsigId,
          ejercicios,
          filas: editAsigFilas,
          notas: editAsigNotas,
          onNotasChange: setEditAsigNotas,
          onAgregarEjercicio: agregarEjercicioAdaptacion,
          onActualizarFila: actualizarFilaAdaptacion,
          onQuitarEjercicio: quitarEjercicioAdaptacion,
          onSubmit: handleGuardarAdaptacion,
          onCancelar: () => setEditingAsigId(null),
        }}
      />

      <RutinasBaseList
        rutinas={rutinasBase}
        mostrarEliminadas={verEliminadas}
        onMostrarEliminadasChange={setVerEliminadas}
        onEditar={iniciarEdicionRutina}
        onEliminar={handleEliminarRutina}
        onReactivar={handleReactivarRutina}
      />
    </div>
  );
}
