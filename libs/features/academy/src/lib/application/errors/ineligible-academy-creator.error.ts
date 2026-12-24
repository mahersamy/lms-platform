import { DomainError } from '@lms/shared-kernel';

export class IneligibleAcademyCreatorError extends DomainError {
  constructor(message = 'User account is not eligible to create an academy') {
    super(message, 'FORBIDDEN');
  }
}
