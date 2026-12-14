import { Deportista } from '../../domain/deportista.domain';

export class DeportistaMapper {
  static toDto(d: Deportista) {
    return {
      id: d.id,
      usuario_id: d.usuarioId,
      entrenador_id: d.entrenadorId,
      nombre: d.nombre,
      email: d.email,
      objetivo: d.objetivo,
      activo: d.activo,
    };
  }
}
