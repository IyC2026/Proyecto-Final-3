import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ActorContext } from '../../application/actor-context';

export interface AuthUser extends ActorContext {
  email: string;
  nombre: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
