import { DomainError } from '@lms/shared-kernel';

export class InvalidEmailError extends DomainError {
  constructor(email: string) {
    super(`Invalid email address: "${email}"`, 'INVALID_EMAIL');
  }
}

export class EmailUniquenessError extends DomainError {
  constructor(email: string) {
    super(`Email address "${email}" is already taken`, 'EMAIL_ALREADY_TAKEN');
  }
}
