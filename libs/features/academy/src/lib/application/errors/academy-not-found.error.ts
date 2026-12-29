import { NotFoundError } from '@lms/shared-kernel';

export class AcademyNotFoundError extends NotFoundError {
  constructor(message = 'Academy not found') {
    super(message);
  }
}
