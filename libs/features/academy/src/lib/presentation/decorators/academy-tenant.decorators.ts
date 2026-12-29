import {
  SetMetadata,
  createParamDecorator,
  type ExecutionContext,
} from '@nestjs/common';
import type { AcademyPermission } from '../../application/authorization/academy-permission.enum';
import { AcademyAccessDeniedError } from '../../application/errors/academy-access-denied.error';
import type { AcademyTenantContext } from '../../application/tenant/academy-tenant-context';

export const ACADEMY_PERMISSIONS_KEY = 'academy_permissions';
export const ACADEMY_SLUG_PARAM_KEY = 'academy_slug_param';
export const ACADEMY_TENANT_REQUEST_KEY = 'academyTenant';

export interface AcademyTenantRequest {
  [ACADEMY_TENANT_REQUEST_KEY]?: AcademyTenantContext;
}

export const RequireAcademyPermission = (
  ...permissions: AcademyPermission[]
) => SetMetadata(ACADEMY_PERMISSIONS_KEY, permissions);

export const AcademySlugParam = (paramName: string) =>
  SetMetadata(ACADEMY_SLUG_PARAM_KEY, paramName);

export const CurrentAcademyTenant = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AcademyTenantContext => {
    const request = ctx.switchToHttp().getRequest<AcademyTenantRequest>();
    const tenant = request[ACADEMY_TENANT_REQUEST_KEY];

    if (!tenant) {
      throw new AcademyAccessDeniedError('Academy tenant context is missing');
    }

    return tenant;
  },
);
