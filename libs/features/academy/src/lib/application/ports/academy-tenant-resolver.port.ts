import type { AcademyTenantContext } from '../tenant/academy-tenant-context';

export const ACADEMY_TENANT_RESOLVER = Symbol('ACADEMY_TENANT_RESOLVER');

export interface ResolveAcademyTenantInput {
  readonly academySlug: string;
  readonly userId: string;
}

export interface AcademyTenantResolver {
  resolveActiveTenant(
    input: ResolveAcademyTenantInput,
  ): Promise<AcademyTenantContext>;
}
