import { httpClient, tokenStorage } from '../api/httpClient';
import { RolUsuario, Usuario } from '../types/domain';

interface LoginResponseApi {
  access_token: string;
  usuario: Usuario;
}

export interface UsuarioAdminItem {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
}

export const usuarioService = {
  async login(email: string, password: string): Promise<Usuario> {
    const res = await httpClient.post<LoginResponseApi>('/auth/login', {
      email,
      password,
    });
    tokenStorage.set(res.access_token);
    return res.usuario;
  },

  async register(
    nombre: string,
    email: string,
    password: string,
    rol: RolUsuario,
  ): Promise<Usuario> {
    return httpClient.post<Usuario>('/auth/register', { nombre, email, password, rol });
  },

  async me(): Promise<Usuario> {
    return httpClient.get<Usuario>('/auth/me');
  },

  async listarEntrenadores(): Promise<UsuarioAdminItem[]> {
    return httpClient.get<UsuarioAdminItem[]>('/auth/entrenadores');
  },

  async actualizarUsuario(
    id: number,
    data: { nombre?: string; email?: string; password?: string },
  ): Promise<UsuarioAdminItem> {
    return httpClient.patch<UsuarioAdminItem>(`/auth/usuarios/${id}`, data);
  },

  async pausarUsuario(id: number): Promise<UsuarioAdminItem> {
    return httpClient.patch<UsuarioAdminItem>(`/auth/usuarios/${id}/pausar`);
  },

  async reactivarUsuario(id: number): Promise<UsuarioAdminItem> {
    return httpClient.patch<UsuarioAdminItem>(`/auth/usuarios/${id}/reactivar`);
  },

  logout(): void {
    tokenStorage.clear();
  },
};
