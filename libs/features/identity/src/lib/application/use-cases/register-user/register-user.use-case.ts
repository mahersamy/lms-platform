import { Inject, Injectable } from '@nestjs/common';
import {
  TRANSACTION_MANAGER,
  type TransactionManager,
} from '@lms/shared-transaction';
import { ConflictError } from '@lms/shared-kernel';
import { AuthenticationIdentity, Email, User } from '../../../domain';
import { EmailAlreadyInUseError } from '../../errors/email-already-in-use.error';
import {
  AUTHENTICATION_IDENTITY_REPOSITORY,
  type AuthenticationIdentityRepository,
} from '../../ports/authentication-identity.repository';
import { PASSWORD_HASHER, type PasswordHasher } from '../../ports/password-hasher';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../ports/user.repository';
import type { RegisterUserInput } from './register-user.input';
import type { RegisterUserOutput } from './register-user.output';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(AUTHENTICATION_IDENTITY_REPOSITORY)
    private readonly authenticationIdentityRepository: AuthenticationIdentityRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,
    @Inject(TRANSACTION_MANAGER)
    private readonly transactionManager: TransactionManager,
  ) {}

  async execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
    const email = Email.create(input.email);

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new EmailAlreadyInUseError();
    }

    // Hash password before opening the database transaction to keep transaction duration short.
    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = User.register({ email });

    let savedUser: User;
    try {
      savedUser = await this.transactionManager.runInTransaction(async () => {
        const persistedUser = await this.userRepository.save(user);

        if (!persistedUser.id) {
          throw new Error('Persisted user is missing a database-generated ID');
        }

        const authenticationIdentity = AuthenticationIdentity.createEmailPassword({
          userId: persistedUser.id,
          email: persistedUser.email,
          passwordHash,
        });

        await this.authenticationIdentityRepository.save(authenticationIdentity);

        return persistedUser;
      });
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new EmailAlreadyInUseError();
      }
      throw error;
    }

    if (!savedUser.id) {
      throw new Error('Persisted user is missing a database-generated ID');
    }

    return {
      id: savedUser.id,
      email: savedUser.email.value,
      status: savedUser.status,
      emailVerifiedAt: savedUser.emailVerifiedAt,
      createdAt: savedUser.createdAt,
    };
  }
}
