export * from './lib/academy.module';
export { AcademyStatus } from './lib/domain/academy/academy-status.enum';
export { AcademyRole } from './lib/domain/membership/academy-role.enum';
export { MembershipStatus } from './lib/domain/membership/membership-status.enum';
export { AcademyPermission } from './lib/application/authorization/academy-permission.enum';
export { canAccessAcademyPermission } from './lib/application/authorization/academy-authorization.policy';
export type { AcademyTenantContext } from './lib/application/tenant/academy-tenant-context';
export {
  ACADEMY_TENANT_RESOLVER,
  type AcademyTenantResolver,
  type ResolveAcademyTenantInput,
} from './lib/application/ports/academy-tenant-resolver.port';
export { AcademyAccessDeniedError } from './lib/application/errors/academy-access-denied.error';
export { AcademyNotFoundError } from './lib/application/errors/academy-not-found.error';
export { AcademyTenantGuard } from './lib/presentation/guards/academy-tenant.guard';
export { AcademyPermissionGuard } from './lib/presentation/guards/academy-permission.guard';
export {
  RequireAcademyPermission,
  AcademySlugParam,
  CurrentAcademyTenant,
} from './lib/presentation/decorators/academy-tenant.decorators';
