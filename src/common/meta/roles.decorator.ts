import { SetMetadata } from '@nestjs/common';
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
export const PERMS_KEY = 'perms'; export const Permissions = (...p: string[]) => SetMetadata(PERMS_KEY, p);
