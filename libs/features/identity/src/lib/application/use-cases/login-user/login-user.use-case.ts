import { Inject, Injectable } from '@nestjs/common';
import { PasswordHashService } from '@lms/infra-crypto';

import { AuthenticationProvider, Email, UserStatus } from '../../../domain';
import { AccountDisabledError } from '../../errors/account-disabled.error';
import { InvalidCredentialsError } from '../../errors/invalid-credentials.error';
import {
  AUTHENTICATION_IDENTITY_REPOSITORY,
  type AuthenticationIdentityRepository,
} from '../../ports/authentication-identity.repository';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../ports/user.repository';
import type { LoginUserInput } from './login-user.input';
import type { LoginUserOutput } from './login-user.output';

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(AUTHENTICATION_IDENTITY_REPOSITORY)
    private readonly authenticationIdentityRepository: AuthenticationIdentityRepository,
    private readonly passwordHasher: PasswordHashService,
  ) {}

  async execute(input: LoginUserInput): Promise<LoginUserOutput> {
    let email: Email;
    try {
      email = Email.create(input.email);
    } catch {
      throw new InvalidCredentialsError();
    }

    const identity =
      await this.authenticationIdentityRepository.findByProviderSubject(
        AuthenticationProvider.EMAIL_PASSWORD,
        email.value,
      );

    if (!identity || !identity.passwordHash) {
      throw new InvalidCredentialsError();
    }

    const isPasswordValid = await this.passwordHasher.verify(
      input.password,
      identity.passwordHash,
    );

    if (!isPasswordValid) {
      throw new InvalidCredentialsError();
    }

    const user = await this.userRepository.findById(identity.userId);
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
      // PENDING_VERIFICATION accounts cannot access protected features until email verification completes.
      canAccessProtectedFeatures: user.status === UserStatus.ACTIVE,
    };
  }
}
