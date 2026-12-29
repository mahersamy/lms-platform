import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { canAccessAcademyPermission } from '../../application/authorization/academy-authorization.policy';
import type { AcademyPermission } from '../../application/authorization/academy-permission.enum';
import { AcademyAccessDeniedError } from '../../application/errors/academy-access-denied.error';
import {
  ACADEMY_PERMISSIONS_KEY,
  ACADEMY_TENANT_REQUEST_KEY,
  type AcademyTenantRequest,
} from '../decorators/academy-tenant.decorators';

@Injectable()
export class AcademyPermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<
      AcademyPermission[]
    >(ACADEMY_PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    // Deny by default when no explicit permissions metadata is configured.
    if (!requiredPermissions || requiredPermissions.length === 0) {
      throw new AcademyAccessDeniedError(
        'Missing required academy permission metadata',
      );
    }

    const request = context.switchToHttp().getRequest<AcademyTenantRequest>();
    const tenant = request[ACADEMY_TENANT_REQUEST_KEY];

    if (!tenant) {
      throw new AcademyAccessDeniedError('Academy tenant context is missing');
    }

    const hasPermission = requiredPermissions.every((permission) =>
      canAccessAcademyPermission(tenant.role, permission),
    );

    if (!hasPermission) {
      throw new AcademyAccessDeniedError('Insufficient academy permissions');
    }

    return true;
  }
}
