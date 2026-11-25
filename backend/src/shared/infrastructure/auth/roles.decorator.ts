import { SetMetadata } from '@nestjs/common';
import { RolUsuario } from '../../../contexts/acceso-usuarios/domain/usuario.domain';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RolUsuario[]) => SetMetadata(ROLES_KEY, roles);

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
