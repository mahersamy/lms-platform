import { DomainError } from '@lms/shared-kernel';
import type { AcademyStatus } from '../academy/academy-status.enum';

export class InvalidAcademyLifecycleTransitionError extends DomainError {
  constructor(from: AcademyStatus, to: AcademyStatus) {
    super(
      `Cannot transition academy status from ${from} to ${to}`,
      'VALIDATION',
    );
  }
}
