import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RolUsuario } from '../../../contexts/acceso-usuarios/domain/usuario.domain';

export interface AuthUser {
  id: number;
  email: string;
  nombre: string;
  rol: RolUsuario;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
