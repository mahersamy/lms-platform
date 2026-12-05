import { DomainError } from '@lms/shared-kernel';

export class InvalidSessionError extends DomainError {
  constructor(message = 'Session is invalid, expired, or revoked') {
    super(message, 'INVALID_SESSION');
  }
}
