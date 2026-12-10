import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { IS_PUBLIC_KEY } from './roles.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
    @Optional()
    private readonly dataSource?: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token Bearer requerido.');
    }

    const token = authHeader.slice(7).trim();
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Token inválido o expirado.');
    }

    if (this.dataSource?.isInitialized) {
      const rows = await this.dataSource.query(
        'SELECT activo, rol FROM usuarios WHERE id = ? LIMIT 1',
        [payload.sub],
      );
      if (rows.length === 0 || !rows[0].activo) {
        throw new UnauthorizedException(
          'Cuenta pausada por falta de pago. Contactá al administrador.',
        );
      }
      if (rows[0].rol === 'DEPORTISTA') {
        const trainerRows = await this.dataSource.query(
          `SELECT u.activo AS entrenador_activo
           FROM deportistas d
           INNER JOIN usuarios u ON u.id = d.entrenador_id
           WHERE d.usuario_id = ?
           LIMIT 1`,
          [payload.sub],
        );
        if (trainerRows.length > 0 && !trainerRows[0].entrenador_activo) {
          throw new UnauthorizedException(
            'El servicio del entrenador se encuentra pausado por falta de pago. Contactá al administrador.',
          );
        }
      }
    }

    request.user = {
      id: payload.sub,
      email: payload.email,
      nombre: payload.nombre,
      rol: payload.rol,
    };
    return true;
  }
}
