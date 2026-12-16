import { useCallback, useEffect, useState } from 'react';
import { entrenamientoService } from '../../services/entrenamientoService';
import { rutinaService } from '../../services/rutinaService';
import type {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EjercicioPlanificado,
  EntrenamientoRealizado,
} from '../../types/domain';
import type { SessionRowState } from '../RutinaTablaPorDias';
import { HistorialSesionesPanel } from './sesiones/HistorialSesionesPanel';
import { SesionEnVivoPanel } from './sesiones/SesionEnVivoPanel';
import type { FilaRegistro } from './sesiones/SesionEnVivoPanel';

interface Props {
  deportistas: Deportista[];
  ejercicios: Ejercicio[];
  onSaved: (deportistaId: number) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function SesionTab({ deportistas, ejercicios, onSaved, notify }: Props) {
  const [deportistaId, setDeportistaId] = useState<number>(0);
  const [adaptaciones, setAdaptaciones] = useState<AdaptacionIndividual[]>([]);
  const [selectedAdaptacionId, setSelectedAdaptacionId] = useState<number>(0);
  const [diaFiltro, setDiaFiltro] = useState<string>('TODOS');
  const [sesionesEnProgreso, setSesionesEnProgreso] = useState<EntrenamientoRealizado[]>([]);
  const [sesionActiva, setSesionActiva] = useState<EntrenamientoRealizado | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const [filas, setFilas] = useState<FilaRegistro[]>([]);
  const [historial, setHistorial] = useState<EntrenamientoRealizado[]>([]);

  const precargarDesdeAdaptacion = useCallback((adapt: AdaptacionIndividual, dia = 'TODOS') => {
    const filtrados =
      dia === 'TODOS'
        ? adapt.ejercicios
        : adapt.ejercicios.filter((e) => (e.dia || 'Día 1') === dia);
    setFilas(
      filtrados.map((e) => ({
        completado: false,
        dia: e.dia || 'Día 1',
        orden: e.orden,
        notaPlanificada: e.nota || '',
        ejercicioId: e.ejercicioId,
        ejercicioNombre: e.ejercicioNombre,
        seriesRealizadas: e.series,
        repeticionesRealizadas: e.repeticiones,
        cargaObjetivoPlanificada: null,
        cargaUtilizada: 0,
        unidadCarga: 'kg',
        molestias: '',
      })),
    );
  }, []);

  const cargarContextoDeportista = useCallback(
    async (depId: number) => {
      try {
        const [adaps, enProg, hist] = await Promise.all([
          rutinaService.listarPorDeportista(depId),
          entrenamientoService.listarEnProgreso(depId),
          entrenamientoService.historial(depId),
        ]);
        setAdaptaciones(adaps);
        setSesionesEnProgreso(enProg);
        setHistorial(hist);
        setSesionActiva(null);
        if (adaps.length > 0) {
          setSelectedAdaptacionId(adaps[0].id);
          setDiaFiltro('TODOS');
          precargarDesdeAdaptacion(adaps[0], 'TODOS');
        } else {
          setSelectedAdaptacionId(0);
          setFilas(
            ejercicios[0]
              ? [
                  {
                    completado: true,
                    ejercicioId: ejercicios[0].id,
                    ejercicioNombre: ejercicios[0].nombre,
                    seriesRealizadas: 3,
                    repeticionesRealizadas: 10,
                    cargaObjetivoPlanificada: null,
                    cargaUtilizada: 0,
                    unidadCarga: 'kg',
                    molestias: '',
                  },
                ]
              : [],
          );
        }
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Error al cargar datos de sesión.', true);
      }
    },
    [ejercicios, notify, precargarDesdeAdaptacion],
  );

  useEffect(() => {
    if (!deportistaId) return;
    cargarContextoDeportista(deportistaId);
  }, [deportistaId, cargarContextoDeportista]);

  async function handleFinalizarOGuardar() {
    const filasRealizadas = filas.filter((f) => f.completado);
    if (filasRealizadas.length === 0) {
      notify('Marcá al menos un ejercicio como realizado para guardar la sesión.', true);
      return;
    }
    if (filasRealizadas.some((f) => f.ejercicioId <= 0)) {
      notify('Seleccioná un ejercicio extra de las sugerencias antes de guardar.', true);
      return;
    }

    const registros = filasRealizadas.map((f) => ({
      ejercicioId: f.ejercicioId,
      dia: f.dia === undefined ? 'Extra' : f.dia,
      orden: f.orden ?? 999,
      seriesRealizadas: Number(f.seriesRealizadas),
      repeticionesRealizadas: Number(f.repeticionesRealizadas),
      cargaUtilizada: Number(f.cargaUtilizada),
      unidadCarga: f.unidadCarga,
      cargaObjetivoPlanificada: f.cargaObjetivoPlanificada,
      completado: f.completado,
      esExtra: f.dia === undefined,
      molestias: f.molestias,
    }));

    try {
      if (sesionActiva) {
        await entrenamientoService.finalizar(sesionActiva.id, { observaciones, registros });
      } else {
        const adapt = adaptaciones.find((a) => a.id === selectedAdaptacionId);
        await entrenamientoService.registrar({
          deportistaId,
          rutinaId: adapt?.rutinaBaseId,
          fecha: new Date().toISOString(),
          estado: 'REALIZADO',
          observaciones,
          registros,
        });
      }
      setObservaciones('');
      setSesionActiva(null);
      await cargarContextoDeportista(deportistaId);
      await onSaved(deportistaId);
      notify('Sesión registrada e incorporada al historial y evolución.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar entrenamiento.', true);
    }
  }

  function agregarEjercicioExtra() {
    if (ejercicios.length === 0) return;
    setFilas((prev) => [
      ...prev,
      {
        completado: true,
        ejercicioId: 0,
        ejercicioNombre: '',
        seriesRealizadas: 3,
        repeticionesRealizadas: 10,
        cargaObjetivoPlanificada: null,
        cargaUtilizada: 0,
        unidadCarga: 'kg',
        molestias: '',
      },
    ]);
  }

  function actualizarFilaRutina(ejercicio: EjercicioPlanificado, patch: Partial<SessionRowState>) {
    setFilas((prev) =>
      prev.map((fila) =>
        fila.dia !== undefined &&
        fila.ejercicioId === ejercicio.ejercicioId &&
        (fila.dia || 'Día 1') === (ejercicio.dia || 'Día 1') &&
        fila.orden === ejercicio.orden
          ? { ...fila, ...patch }
          : fila,
      ),
    );
  }

  function actualizarFilaExtra(index: number, patch: Partial<FilaRegistro>) {
    setFilas((prev) => prev.map((fila, i) => (i === index ? { ...fila, ...patch } : fila)));
  }

  function quitarFilaExtra(index: number) {
    setFilas((prev) => prev.filter((_, i) => i !== index));
  }

  function cambiarDiaFiltro(dia: string) {
    setDiaFiltro(dia);
    const adaptacion = adaptaciones[0];
    if (adaptacion) precargarDesdeAdaptacion(adaptacion, dia);
  }

  function continuarSesion(sesion: EntrenamientoRealizado) {
    setSesionActiva(sesion);
    setObservaciones(sesion.observaciones || '');
  }

  return (
    <>
      <SesionEnVivoPanel
        deportistas={deportistas}
        ejercicios={ejercicios}
        deportistaId={deportistaId}
        onDeportistaChange={setDeportistaId}
        adaptacion={adaptaciones[0]}
        diaFiltro={diaFiltro}
        onDiaChange={cambiarDiaFiltro}
        sesionesEnProgreso={sesionesEnProgreso}
        sesionActiva={sesionActiva}
        onContinuarSesion={continuarSesion}
        filas={filas}
        onAgregarEjercicioExtra={agregarEjercicioExtra}
        onActualizarFilaRutina={actualizarFilaRutina}
        onActualizarFilaExtra={actualizarFilaExtra}
        onQuitarFilaExtra={quitarFilaExtra}
        observaciones={observaciones}
        onObservacionesChange={setObservaciones}
        onGuardar={handleFinalizarOGuardar}
      />

      <HistorialSesionesPanel deportistaId={deportistaId} historial={historial} />
    </>
  );
}
