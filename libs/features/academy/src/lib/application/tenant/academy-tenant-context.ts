import type { AcademyRole } from '../../domain';

/**
 * Server-validated tenant context constructed only after authentication,
 * global user status validation, active academy resolution, and active
 * membership validation.
 */
export interface AcademyTenantContext {
  readonly academyId: string;
  readonly userId: string;
  readonly membershipId: string;
  readonly role: AcademyRole;
}
