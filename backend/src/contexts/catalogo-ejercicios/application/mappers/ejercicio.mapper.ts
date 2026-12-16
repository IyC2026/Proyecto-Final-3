import { CategoriaEjercicio, Ejercicio } from '../../domain/ejercicio.domain';

export class EjercicioMapper {
  static toDto(e: Ejercicio) {
    return {
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      grupo_muscular: e.grupoMuscular,
      activo: e.activo,
    };
  }

  static categoriaToDto(c: CategoriaEjercicio) {
    return {
      id: c.id,
      nombre: c.nombre,
      activo: c.activo,
    };
  }
}
