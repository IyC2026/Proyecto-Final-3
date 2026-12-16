import { useCallback, useEffect, useState } from 'react';
import { deportistaService } from '../../services/deportistaService';
import { UsuarioAdminItem, usuarioService } from '../../services/usuarioService';
import { Deportista } from '../../types/domain';
import { CuentaEntrenadorPanel } from './administracion/CuentaEntrenadorPanel';
import { CuentasDeportistasPanel } from './administracion/CuentasDeportistasPanel';

interface Props {
  onReload?: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function AdminEntrenadorTab({ onReload, notify }: Props) {
  const [entrenadores, setEntrenadores] = useState<UsuarioAdminItem[]>([]);
  const [deportistas, setDeportistas] = useState<Deportista[]>([]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [verPassword, setVerPassword] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [listaEntrenadores, listaDeportistas] = await Promise.all([
        usuarioService.listarEntrenadores(),
        deportistaService.listar(true),
      ]);
      setEntrenadores(listaEntrenadores);
      setDeportistas(listaDeportistas);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al cargar cuentas.', true);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function handleGuardar(id: number) {
    try {
      const payload: { nombre?: string; email?: string; password?: string } = {
        nombre: editNombre,
        email: editEmail,
      };
      if (editPassword.trim()) {
        payload.password = editPassword.trim();
      }
      await usuarioService.actualizarUsuario(id, payload);
      setEditingId(null);
      setEditPassword('');
      await cargar();
      notify('Datos del entrenador actualizados.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al actualizar entrenador.', true);
    }
  }

  async function handlePausarEntrenador(id: number) {
    try {
      await usuarioService.pausarUsuario(id);
      await cargar();
      notify(
        'Cuenta del entrenador congelada por falta de pago (acceso bloqueado para él y sus deportistas).',
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al congelar cuenta.', true);
    }
  }

  async function handleReactivarEntrenador(id: number) {
    try {
      await usuarioService.reactivarUsuario(id);
      await cargar();
      notify('Cuenta del entrenador reactivada.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar cuenta.', true);
    }
  }

  async function handleCongelarDeportista(dep: Deportista) {
    try {
      await deportistaService.desvincular(dep.id);
      await cargar();
      if (onReload) await onReload();
      notify(`Cuenta de ${dep.nombre} congelada/pausada (su historial se conserva).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al congelar deportista.', true);
    }
  }

  async function handleReactivarDeportista(dep: Deportista) {
    try {
      await deportistaService.reactivar(dep.id);
      await cargar();
      if (onReload) await onReload();
      notify(`Cuenta de ${dep.nombre} reactivada.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al reactivar deportista.', true);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <CuentaEntrenadorPanel
        entrenadores={entrenadores}
        loading={loading}
        editor={{
          id: editingId,
          nombre: editNombre,
          email: editEmail,
          password: editPassword,
          verPassword,
          onIniciar: (entrenador) => {
            setEditingId(entrenador.id);
            setEditNombre(entrenador.nombre);
            setEditEmail(entrenador.email);
            setEditPassword('');
          },
          onNombreChange: setEditNombre,
          onEmailChange: setEditEmail,
          onPasswordChange: setEditPassword,
          onTogglePassword: () => setVerPassword((visible) => !visible),
          onGuardar: handleGuardar,
          onCancelar: () => {
            setEditingId(null);
            setEditPassword('');
          },
        }}
        onPausar={handlePausarEntrenador}
        onReactivar={handleReactivarEntrenador}
      />
      <CuentasDeportistasPanel
        deportistas={deportistas}
        loading={loading}
        onCongelar={handleCongelarDeportista}
        onReactivar={handleReactivarDeportista}
      />
    </div>
  );
}
