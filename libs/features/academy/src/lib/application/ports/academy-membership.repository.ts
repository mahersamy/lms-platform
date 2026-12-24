import type { Repository } from '@lms/shared-kernel';
import type { AcademyMembership } from '../../domain';

export const ACADEMY_MEMBERSHIP_REPOSITORY = Symbol(
  'ACADEMY_MEMBERSHIP_REPOSITORY',
);

export interface AcademyMembershipRepository
  extends Repository<AcademyMembership> {
  findByAcademyAndUser(
    academyId: string,
    userId: string,
  ): Promise<AcademyMembership | null>;
}
