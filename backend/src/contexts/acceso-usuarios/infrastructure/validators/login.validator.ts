import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class LoginValidator {
  constructor(private readonly dataSource: DataSource) {}

  async validarEntrenadorActivo(deportistaUsuarioId: number): Promise<void> {
    const rows: Array<{ entrenador_activo: number | boolean }> = await this.dataSource.query(
      `SELECT u.activo AS entrenador_activo
         FROM deportistas d
         INNER JOIN usuarios u ON u.id = d.entrenador_id
         WHERE d.usuario_id = ?
         LIMIT 1`,
      [deportistaUsuarioId],
    );

    if (rows.length > 0 && !rows[0].entrenador_activo) {
      throw new UnauthorizedException(
        'El servicio del entrenador se encuentra pausado por falta de pago. Contactá al administrador.',
      );
    }
  }
}
