import { Inject, Injectable } from '@nestjs/common';
import type {
  UserEligibility,
  UserEligibilityReader,
} from '@lms/shared-kernel';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../application/ports/user.repository';
import { UserStatus } from '../../domain';

@Injectable()
export class IdentityUserEligibilityReader implements UserEligibilityReader {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async checkEligibility(userId: string): Promise<UserEligibility | null> {
    const user = await this.userRepository.findById(userId);
    if (!user?.id) {
      return null;
    }

    const isBlocked =
      user.status === UserStatus.SUSPENDED ||
      user.status === UserStatus.DEACTIVATED;

    // Policy note: reject globally disabled users; PENDING_VERIFICATION is
    // permitted until Identity exposes email verification delivery.
    return {
      id: user.id,
      canCreateAcademy: !isBlocked,
      isBlocked,
    };
  }
}
