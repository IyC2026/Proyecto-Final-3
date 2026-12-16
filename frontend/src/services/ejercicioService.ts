import { httpClient } from '../api/httpClient';
import { CategoriaEjercicio, Ejercicio } from '../types/domain';

interface EjercicioApi {
  id: number;
  nombre: string;
  descripcion: string;
  grupo_muscular: string;
  activo: boolean;
}

const fromApi = (e: EjercicioApi): Ejercicio => ({
  id: e.id,
  nombre: e.nombre,
  descripcion: e.descripcion,
  grupoMuscular: e.grupo_muscular,
  activo: e.activo ?? true,
});

export const ejercicioService = {
  async listarCategorias(incluirInactivas = false): Promise<CategoriaEjercicio[]> {
    const qs = incluirInactivas ? '?incluir_inactivas=true' : '';
    return httpClient.get<CategoriaEjercicio[]>(`/ejercicios/categorias${qs}`);
  },

  async crearCategoria(nombre: string): Promise<CategoriaEjercicio> {
    return httpClient.post<CategoriaEjercicio>('/ejercicios/categorias', { nombre });
  },

  async eliminarCategoria(id: number): Promise<CategoriaEjercicio> {
    return httpClient.delete<CategoriaEjercicio>(`/ejercicios/categorias/${id}`);
  },

  async reactivarCategoria(id: number): Promise<CategoriaEjercicio> {
    return httpClient.patch<CategoriaEjercicio>(`/ejercicios/categorias/${id}/reactivar`);
  },

  async listar(incluirInactivos = false): Promise<Ejercicio[]> {
    const qs = incluirInactivos ? '?incluir_inactivos=true' : '';
    const rows = await httpClient.get<EjercicioApi[]>(`/ejercicios${qs}`);
    return rows.map(fromApi);
  },

  async crear(nombre: string, descripcion: string, grupoMuscular: string): Promise<Ejercicio> {
    const row = await httpClient.post<EjercicioApi>('/ejercicios', {
      nombre,
      descripcion,
      grupo_muscular: grupoMuscular,
    });
    return fromApi(row);
  },

  async actualizar(
    id: number,
    nombre: string,
    descripcion: string,
    grupoMuscular: string,
  ): Promise<Ejercicio> {
    const row = await httpClient.put<EjercicioApi>(`/ejercicios/${id}`, {
      nombre,
      descripcion,
      grupo_muscular: grupoMuscular,
    });
    return fromApi(row);
  },

  async eliminar(id: number): Promise<Ejercicio> {
    return fromApi(await httpClient.delete<EjercicioApi>(`/ejercicios/${id}`));
  },

  async reactivar(id: number): Promise<Ejercicio> {
    return fromApi(await httpClient.patch<EjercicioApi>(`/ejercicios/${id}/reactivar`));
  },
};
