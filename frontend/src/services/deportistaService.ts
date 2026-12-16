import { httpClient } from '../api/httpClient';
import { Deportista } from '../types/domain';

interface DeportistaApi {
  id: number;
  usuario_id: number;
  entrenador_id: number;
  nombre: string;
  email: string;
  objetivo: string;
  activo: boolean;
}

const fromApi = (d: DeportistaApi): Deportista => ({
  id: d.id,
  usuarioId: d.usuario_id,
  entrenadorId: d.entrenador_id,
  nombre: d.nombre,
  email: d.email,
  objetivo: d.objetivo,
  activo: d.activo,
});

export const deportistaService = {
  async listar(incluirInactivos = false): Promise<Deportista[]> {
    const qs = incluirInactivos ? '?incluir_inactivos=true' : '';
    const rows = await httpClient.get<DeportistaApi[]>(`/deportistas${qs}`);
    return rows.map(fromApi);
  },

  async miPerfil(): Promise<Deportista> {
    return fromApi(await httpClient.get<DeportistaApi>('/deportistas/mi-perfil'));
  },

  async crear(
    nombre: string,
    email: string,
    objetivo: string,
    password?: string,
  ): Promise<Deportista> {
    const payload: Record<string, string> = { nombre, email, objetivo };
    if (password) payload.password = password;
    return fromApi(await httpClient.post<DeportistaApi>('/deportistas', payload));
  },

  async actualizar(id: number, nombre: string, objetivo: string): Promise<Deportista> {
    return fromApi(await httpClient.put<DeportistaApi>(`/deportistas/${id}`, { nombre, objetivo }));
  },

  async desvincular(id: number): Promise<Deportista> {
    return fromApi(await httpClient.patch<DeportistaApi>(`/deportistas/${id}/desvincular`));
  },

  async reactivar(id: number): Promise<Deportista> {
    return fromApi(await httpClient.patch<DeportistaApi>(`/deportistas/${id}/reactivar`));
  },

  async cambiarPassword(id: number, password: string): Promise<void> {
    await httpClient.patch(`/deportistas/${id}/password`, { password });
  },
};
