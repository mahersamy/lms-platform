import { DomainError } from '@lms/shared-kernel';

export class AcademyAccessDeniedError extends DomainError {
  constructor(message = 'You do not have permission to access this academy') {
    super(message, 'FORBIDDEN');
  }
}
