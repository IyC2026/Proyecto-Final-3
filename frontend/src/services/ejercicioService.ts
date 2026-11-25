import { httpClient } from '../api/httpClient';
import { Ejercicio } from '../types/domain';

interface EjercicioApi {
  id: number;
  nombre: string;
  descripcion: string;
  grupo_muscular: string;
}

const fromApi = (e: EjercicioApi): Ejercicio => ({
  id: e.id,
  nombre: e.nombre,
  descripcion: e.descripcion,
  grupoMuscular: e.grupo_muscular,
});

export const ejercicioService = {
  async listar(): Promise<Ejercicio[]> {
    const rows = await httpClient.get<EjercicioApi[]>('/ejercicios');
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
};
