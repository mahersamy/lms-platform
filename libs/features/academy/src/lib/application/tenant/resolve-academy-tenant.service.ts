import { Inject, Injectable } from '@nestjs/common';
import {
  USER_ELIGIBILITY_READER,
  type UserEligibilityReader,
} from '@lms/shared-kernel';
import { AcademySlug } from '../../domain';
import { AcademyAccessDeniedError } from '../errors/academy-access-denied.error';
import { AcademyNotFoundError } from '../errors/academy-not-found.error';
import {
  ACADEMY_MEMBERSHIP_REPOSITORY,
  type AcademyMembershipRepository,
} from '../ports/academy-membership.repository';
import {
  ACADEMY_REPOSITORY,
  type AcademyRepository,
} from '../ports/academy.repository';
import type {
  AcademyTenantResolver,
  ResolveAcademyTenantInput,
} from '../ports/academy-tenant-resolver.port';
import type { AcademyTenantContext } from './academy-tenant-context';

@Injectable()
export class ResolveAcademyTenantService implements AcademyTenantResolver {
  constructor(
    @Inject(ACADEMY_REPOSITORY)
    private readonly academyRepository: AcademyRepository,
    @Inject(ACADEMY_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: AcademyMembershipRepository,
    @Inject(USER_ELIGIBILITY_READER)
    private readonly userEligibilityReader: UserEligibilityReader,
  ) {}

  async resolveActiveTenant(
    input: ResolveAcademyTenantInput,
  ): Promise<AcademyTenantContext> {
    const slug = AcademySlug.create(input.academySlug);

    const eligibility = await this.userEligibilityReader.checkEligibility(
      input.userId,
    );
    if (!eligibility || eligibility.isBlocked) {
      throw new AcademyAccessDeniedError(
        'User account is not permitted to access academies',
      );
    }

    const academy = await this.academyRepository.findBySlug(slug);
    if (!academy || !academy.id) {
      throw new AcademyNotFoundError();
    }

    const membership = await this.membershipRepository.findByAcademyAndUser(
      academy.id,
      input.userId,
    );
    // Return not-found for non-members so callers cannot enumerate pending,
    // suspended, or private academies they do not belong to.
    if (!membership || !membership.id) {
      throw new AcademyNotFoundError();
    }

    if (!academy.isActive) {
      throw new AcademyAccessDeniedError('Academy is not active');
    }

    if (!membership.isActive) {
      throw new AcademyAccessDeniedError(
        'Active academy membership is required',
      );
    }

    return {
      academyId: academy.id,
      userId: input.userId,
      membershipId: membership.id,
      role: membership.role,
    };
  }
}
