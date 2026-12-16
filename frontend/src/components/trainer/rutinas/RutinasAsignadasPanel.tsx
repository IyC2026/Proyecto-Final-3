import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  AdaptacionIndividual,
  Deportista,
  Ejercicio,
  EjercicioPlanificadoInput,
} from '../../../types/domain';
import { RutinaTablaPorDias } from '../../RutinaTablaPorDias';
import { AutocompleteField } from '../AutocompleteField';
import { AdaptacionForm } from './AdaptacionForm';

interface AdaptacionEditor {
  editingId: number | null;
  ejercicios: Ejercicio[];
  filas: EjercicioPlanificadoInput[];
  notas: string;
  onNotasChange: (notas: string) => void;
  onAgregarEjercicio: () => void;
  onActualizarFila: (index: number, patch: Partial<EjercicioPlanificadoInput>) => void;
  onQuitarEjercicio: (index: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>, adaptacionId: number) => void;
  onCancelar: () => void;
}

interface Props {
  deportistas: Deportista[];
  deportistaId: number;
  asignaciones: AdaptacionIndividual[];
  onDeportistaChange: (id: number) => void;
  onEditar: (adaptacion: AdaptacionIndividual) => void;
  onDesasignar: (adaptacion: AdaptacionIndividual) => void;
  onReasignar: (adaptacion: AdaptacionIndividual) => void;
  editor: AdaptacionEditor;
}

export function RutinasAsignadasPanel({
  deportistas,
  deportistaId,
  asignaciones,
  onDeportistaChange,
  onEditar,
  onDesasignar,
  onReasignar,
  editor,
}: Props) {
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [expandidas, setExpandidas] = useState<Record<number, boolean>>({});
  const asignacionesVisibles = asignaciones.filter(
    (asignacion) => mostrarHistorial || asignacion.activa,
  );

  const toggleExpansion = (id: number) => {
    setExpandidas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
        <h3 style={{ margin: 0 }}>Rutina Asignada por Deportista</h3>
        <label
          style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, fontWeight: 500 }}
        >
          <input
            type="checkbox"
            style={{ width: 'auto', margin: 0 }}
            checked={mostrarHistorial}
            onChange={(e) => setMostrarHistorial(e.target.checked)}
          />
          Mostrar historial de desasociadas
        </label>
      </div>

      <div style={{ maxWidth: 380, marginBottom: 12 }}>
        <AutocompleteField
          id="assigned-routines-athlete-search"
          label="Seleccionar Deportista"
          placeholder="Escribí el nombre para buscar"
          options={deportistas.map((deportista) => ({
            id: deportista.id,
            label: `${deportista.nombre}${deportista.activo ? '' : ' (Desvinculado)'}`,
            detail: deportista.objetivo,
            searchText: deportista.nombre,
          }))}
          selectedId={deportistaId}
          onSelect={onDeportistaChange}
        />
      </div>

      {!deportistaId ? (
        <p style={{ color: '#64748b' }}>Buscá y seleccioná un deportista para ver sus rutinas.</p>
      ) : asignacionesVisibles.length === 0 ? (
        <p style={{ color: '#64748b' }}>Este deportista no tiene rutinas asignadas.</p>
      ) : (
        asignacionesVisibles.map((asignacion) => {
          const expandida = !!expandidas[asignacion.id];
          const editando = editor.editingId === asignacion.id;

          return (
            <div
              key={asignacion.id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                padding: 12,
                marginBottom: 10,
                opacity: asignacion.activa ? 1 : 0.7,
              }}
            >
              <div
                onClick={() => toggleExpansion(asignacion.id)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 13, color: '#64748b', width: 14 }}>
                    {expandida ? '▼' : '▶'}
                  </span>
                  <div>
                    <strong>{asignacion.rutinaNombre}</strong>{' '}
                    <span className={`badge ${asignacion.activa ? '' : 'inactive'}`}>
                      {asignacion.activa ? 'Asociada' : 'Desasociada'}
                    </span>
                    {asignacion.notas && (
                      <span style={{ fontSize: 13, color: '#475569', marginLeft: 8 }}>
                        — {asignacion.notas}
                      </span>
                    )}
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      Asignada: {new Date(asignacion.fechaAsignacion).toLocaleDateString()}
                      {asignacion.fechaDesasignacion &&
                        ` · Desasociada: ${new Date(asignacion.fechaDesasignacion).toLocaleDateString()}`}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                  {asignacion.activa ? (
                    <>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => {
                          setExpandidas((prev) => ({ ...prev, [asignacion.id]: true }));
                          onEditar(asignacion);
                        }}
                      >
                        Adaptar / Editar
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => onDesasignar(asignacion)}
                      >
                        Desasociar
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => onReasignar(asignacion)}>
                      Volver a asociar
                    </button>
                  )}
                </div>
              </div>

              {editando ? (
                <AdaptacionForm
                  ejercicios={editor.ejercicios}
                  filas={editor.filas}
                  notas={editor.notas}
                  onNotasChange={editor.onNotasChange}
                  onAgregarEjercicio={editor.onAgregarEjercicio}
                  onActualizarFila={editor.onActualizarFila}
                  onQuitarEjercicio={editor.onQuitarEjercicio}
                  onSubmit={(event) => editor.onSubmit(event, asignacion.id)}
                  onCancelar={editor.onCancelar}
                />
              ) : (
                expandida && (
                  <div style={{ marginTop: 10 }}>
                    <RutinaTablaPorDias ejercicios={asignacion.ejercicios} />
                  </div>
                )
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
