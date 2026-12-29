import {
  Inject,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedPrincipal } from '@lms/shared-kernel';
import { AcademyNotFoundError } from '../../application/errors/academy-not-found.error';
import {
  ACADEMY_TENANT_RESOLVER,
  type AcademyTenantResolver,
} from '../../application/ports/academy-tenant-resolver.port';
import {
  ACADEMY_SLUG_PARAM_KEY,
  ACADEMY_TENANT_REQUEST_KEY,
  type AcademyTenantRequest,
} from '../decorators/academy-tenant.decorators';

interface TenantHttpRequest extends AcademyTenantRequest {
  user?: AuthenticatedPrincipal;
  params?: Record<string, string | undefined>;
}

const DEFAULT_ACADEMY_SLUG_PARAM = 'academySlug';

@Injectable()
export class AcademyTenantGuard implements CanActivate {
  constructor(
    @Inject(ACADEMY_TENANT_RESOLVER)
    private readonly tenantResolver: AcademyTenantResolver,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<TenantHttpRequest>();
    const principal = request.user;

    if (!principal?.userId) {
      throw new UnauthorizedException('Authentication is required');
    }

    const slugParamName =
      this.reflector.getAllAndOverride<string>(ACADEMY_SLUG_PARAM_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? DEFAULT_ACADEMY_SLUG_PARAM;

    const academySlug = request.params?.[slugParamName];
    if (typeof academySlug !== 'string' || academySlug.trim().length === 0) {
      throw new AcademyNotFoundError();
    }

    const tenant = await this.tenantResolver.resolveActiveTenant({
      academySlug,
      userId: principal.userId,
    });

    request[ACADEMY_TENANT_REQUEST_KEY] = tenant;
    return true;
  }
}
