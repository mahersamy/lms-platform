import { AcademyRole } from '../../domain';
import { AcademyPermission } from './academy-permission.enum';

const ROLE_PERMISSIONS: Readonly<
  Record<AcademyRole, ReadonlySet<AcademyPermission>>
> = {
  [AcademyRole.OWNER]: new Set<AcademyPermission>([
    AcademyPermission.ACADEMY_VIEW,
    AcademyPermission.ACADEMY_UPDATE,
    AcademyPermission.ACADEMY_TRANSFER_OWNERSHIP,
    AcademyPermission.MEMBERS_INVITE,
    AcademyPermission.MEMBERS_REMOVE,
    AcademyPermission.MEMBERS_MANAGE_ADMINS,
  ]),
  [AcademyRole.ADMIN]: new Set<AcademyPermission>([
    AcademyPermission.ACADEMY_VIEW,
    AcademyPermission.ACADEMY_UPDATE,
    AcademyPermission.MEMBERS_INVITE,
    // Note: removing/modifying members must still protect the active OWNER at use-case level.
    AcademyPermission.MEMBERS_REMOVE,
  ]),
  [AcademyRole.INSTRUCTOR]: new Set<AcademyPermission>([
    AcademyPermission.ACADEMY_VIEW,
  ]),
  [AcademyRole.STUDENT]: new Set<AcademyPermission>([
    AcademyPermission.ACADEMY_VIEW,
  ]),
};

/**
 * Pure deny-by-default evaluator mapping an AcademyRole to an AcademyPermission.
 * Unknown roles or permissions always evaluate to false.
 */
export function canAccessAcademyPermission(
  role: AcademyRole,
  permission: AcademyPermission,
): boolean {
  if (!Object.prototype.hasOwnProperty.call(ROLE_PERMISSIONS, role)) {
    return false;
  }

  return ROLE_PERMISSIONS[role].has(permission);
}
