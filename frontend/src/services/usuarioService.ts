import { httpClient, tokenStorage } from '../api/httpClient';
import { RolUsuario, Usuario } from '../types/domain';

interface LoginResponseApi {
  access_token: string;
  usuario: Usuario;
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

  logout(): void {
    tokenStorage.clear();
  },
};
