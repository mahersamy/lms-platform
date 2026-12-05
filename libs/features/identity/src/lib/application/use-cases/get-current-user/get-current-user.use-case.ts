import { Inject, Injectable } from '@nestjs/common';
import { InvalidSessionError, UserStatus } from '../../../domain';
import { AccountDisabledError } from '../../errors/account-disabled.error';
import { InvalidCredentialsError } from '../../errors/invalid-credentials.error';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../ports/session.repository';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../ports/user.repository';
import type { LoginUserOutput } from '../login-user/login-user.output';

export interface GetCurrentUserInput {
  userId: string;
  sessionId: string;
}

@Injectable()
export class GetCurrentUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(input: GetCurrentUserInput): Promise<LoginUserOutput> {
    const session = await this.sessionRepository.findById(input.sessionId);
    if (!session || !session.isActive() || session.userId !== input.userId) {
      throw new InvalidSessionError();
    }

    const user = await this.userRepository.findById(input.userId);
    if (!user || !user.id) {
      throw new InvalidCredentialsError();
    }

    if (
      user.status === UserStatus.SUSPENDED ||
      user.status === UserStatus.DEACTIVATED
    ) {
      throw new AccountDisabledError();
    }

    return {
      id: user.id,
      email: user.email.value,
      status: user.status,
      emailVerifiedAt: user.emailVerifiedAt,
      isEmailVerified: user.isEmailVerified,
      canAccessProtectedFeatures: user.status === UserStatus.ACTIVE,
    };
  }
}
