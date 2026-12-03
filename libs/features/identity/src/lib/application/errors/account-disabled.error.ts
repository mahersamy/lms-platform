import { DomainError } from '@lms/shared-kernel';

export class AccountDisabledError extends DomainError {
  constructor(message = 'User account is suspended or deactivated') {
    super(message, 'FORBIDDEN');
  }
}
