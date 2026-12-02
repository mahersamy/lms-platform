import { ConflictError } from '@lms/shared-kernel';

export class EmailAlreadyInUseError extends ConflictError {
  constructor(message = 'Email is already in use') {
    super(message);
  }
}
