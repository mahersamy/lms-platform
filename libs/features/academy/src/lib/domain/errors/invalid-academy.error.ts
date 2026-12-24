import { DomainError } from '@lms/shared-kernel';

export class InvalidAcademyError extends DomainError {
  constructor(message: string) {
    super(message, 'VALIDATION');
  }
}
