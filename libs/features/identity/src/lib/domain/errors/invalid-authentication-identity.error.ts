import { DomainError } from '@lms/shared-kernel';

export class InvalidAuthenticationIdentityError extends DomainError {
  constructor(message: string) {
    super(message, 'INVALID_AUTHENTICATION_IDENTITY');
  }
}
