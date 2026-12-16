import type { FormEventHandler } from 'react';
import type { Deportista, Rutina } from '../../../types/domain';
import { AutocompleteField } from '../AutocompleteField';

interface Props {
  rutinas: Rutina[];
  deportistas: Deportista[];
  rutinaId: number;
  deportistaId: number;
  onRutinaChange: (id: number) => void;
  onDeportistaChange: (id: number) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

export function AsociarRutinaForm({
  rutinas,
  deportistas,
  rutinaId,
  deportistaId,
  onRutinaChange,
  onDeportistaChange,
  onSubmit,
}: Props) {
  return (
    <div className="card">
      <h3>Asociar Rutina a Deportista</h3>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: 0 }}>
        Elegí una rutina base y asignala a un deportista. Si querés personalizarla o agregarle
        notas, hacelo luego desde la sección de abajo.
      </p>
      <form onSubmit={onSubmit}>
        <AutocompleteField
          id="routine-search"
          label="Rutina Base"
          placeholder="Escribí el nombre de la rutina"
          options={rutinas.map((rutina) => ({ id: rutina.id, label: rutina.nombre }))}
          selectedId={rutinaId}
          onSelect={onRutinaChange}
        />

        <AutocompleteField
          id="athlete-search"
          label="Deportista activo"
          placeholder="Escribí el nombre o el objetivo"
          options={deportistas.map((deportista) => ({
            id: deportista.id,
            label: deportista.nombre,
            detail: deportista.objetivo,
            searchText: deportista.nombre,
          }))}
          selectedId={deportistaId}
          onSelect={onDeportistaChange}
        />

        <button type="submit">Asociar rutina</button>
      </form>
    </div>
  );
}
