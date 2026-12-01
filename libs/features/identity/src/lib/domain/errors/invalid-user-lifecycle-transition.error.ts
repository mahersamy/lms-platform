import { DomainError } from '@lms/shared-kernel';
import type { UserStatus } from '../user/user-status.enum';

export class InvalidUserLifecycleTransitionError extends DomainError {
  constructor(from: UserStatus, to: UserStatus, reason?: string) {
    const detail = reason ? `: ${reason}` : '';
    super(
      `Cannot transition user status from ${from} to ${to}${detail}`,
      'INVALID_USER_LIFECYCLE_TRANSITION',
    );
  }
}
