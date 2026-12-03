import { DomainError } from '@lms/shared-kernel';

export class InvalidCredentialsError extends DomainError {
  constructor(message = 'Invalid email or password') {
    super(message, 'UNAUTHORIZED');
  }
}
