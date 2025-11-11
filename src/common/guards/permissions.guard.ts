import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPerms = this.reflector.get<string[]>('permissions', context.getHandler());
    if (!requiredPerms) return true;

    const { user } = context.switchToHttp().getRequest();
    const userPerms = new Set(
      (user?.roles ?? []).flatMap((r: any) => (r.permissions ?? []).map((p: any) => p.name)),
    );

    const hasAll = requiredPerms.every((p) => userPerms.has(p));
    if (!hasAll) throw new ForbiddenException('Missing permission');
    return true;
  }
}
