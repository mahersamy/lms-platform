import { Inject, Injectable } from '@nestjs/common';
import { ConflictError } from '@lms/shared-kernel';
import { Email, User } from '../../../domain';
import { EmailAlreadyInUseError } from '../../errors/email-already-in-use.error';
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
  ) {}

  async execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
    const email = Email.create(input.email);

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new EmailAlreadyInUseError();
    }

    const user = User.register({ email });

    let savedUser: User;
    try {
      savedUser = await this.userRepository.save(user);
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
