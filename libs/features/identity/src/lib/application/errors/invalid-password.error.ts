import { DomainError } from '@lms/shared-kernel';

export class InvalidPasswordError extends DomainError {
  constructor(message = 'Password must not be empty') {
    super(message, 'VALIDATION');
  }
}
