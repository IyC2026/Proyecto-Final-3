import { FormEvent, useState } from 'react';
import { deportistaService } from '../../services/deportistaService';
import { Deportista } from '../../types/domain';
import { DeportistasList } from './deportistas/DeportistasList';

interface Props {
  deportistas: Deportista[];
  incluirInactivos: boolean;
  onToggleInactivos: (val: boolean) => void;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function DeportistasTab({
  deportistas,
  incluirInactivos,
  onToggleInactivos,
  onReload,
  notify,
}: Props) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editObjetivo, setEditObjetivo] = useState('');
  const [passwordId, setPasswordId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await deportistaService.crear(
        nombre,
        email,
        objetivo,
        password.trim() ? password.trim() : undefined,
      );
      setNombre('');
      setEmail('');
      setPassword('');
      setObjetivo('');
      await onReload();
      notify('Deportista registrado y asociado correctamente.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al registrar deportista.', true);
    }
  }

  async function handleCambiarPassword(id: number) {
    if (newPassword.trim().length < 6) {
      notify('La contraseña debe tener al menos 6 caracteres.', true);
      return;
    }
    try {
      await deportistaService.cambiarPassword(id, newPassword.trim());
      setPasswordId(null);
      setNewPassword('');
      notify('Contraseña del deportista actualizada.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cambiar contraseña.', true);
    }
  }

  async function handleSaveEdit(id: number) {
    try {
      await deportistaService.actualizar(id, editNombre, editObjetivo);
      setEditingId(null);
      await onReload();
      notify('Datos del deportista actualizados.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al actualizar.', true);
    }
  }

  function iniciarEdicion(deportista: Deportista) {
    setEditingId(deportista.id);
    setEditNombre(deportista.nombre);
    setEditObjetivo(deportista.objetivo);
    setPasswordId(null);
  }

  function iniciarCambioPassword(id: number) {
    setPasswordId(id);
    setNewPassword('');
    setEditingId(null);
  }

  function cancelarCambioPassword() {
    setPasswordId(null);
    setNewPassword('');
  }

  async function handleDesvincular(deportista: Deportista) {
    try {
      await deportistaService.desvincular(deportista.id);
      await onReload();
      notify('Deportista pausado/desvinculado (su historial se conserva).');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error', true);
    }
  }

  async function handleReactivar(deportista: Deportista) {
    try {
      await deportistaService.reactivar(deportista.id);
      await onReload();
      notify('Deportista reactivado.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error', true);
    }
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Registrar Deportista</h3>
        <form onSubmit={handleCreate}>
          <label>Nombre completo</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Contraseña inicial (opcional, por defecto 123456)</label>
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            placeholder="Dejá vacío para usar 123456"
          />
          <label>Objetivo</label>
          <input
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            placeholder="Ej. Fuerza e hipertrofia"
          />
          <button type="submit">Agregar deportista</button>
        </form>
      </div>

      <DeportistasList
        deportistas={deportistas}
        incluirInactivos={incluirInactivos}
        onToggleInactivos={onToggleInactivos}
        edicion={{
          id: editingId,
          nombre: editNombre,
          objetivo: editObjetivo,
          onIniciar: iniciarEdicion,
          onNombreChange: setEditNombre,
          onObjetivoChange: setEditObjetivo,
          onGuardar: handleSaveEdit,
          onCancelar: () => setEditingId(null),
        }}
        cambioPassword={{
          id: passwordId,
          valor: newPassword,
          onIniciar: iniciarCambioPassword,
          onChange: setNewPassword,
          onGuardar: handleCambiarPassword,
          onCancelar: cancelarCambioPassword,
        }}
        onDesvincular={handleDesvincular}
        onReactivar={handleReactivar}
      />
    </div>
  );
}
