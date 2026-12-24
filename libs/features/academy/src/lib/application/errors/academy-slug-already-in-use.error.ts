import { ConflictError } from '@lms/shared-kernel';

export class AcademySlugAlreadyInUseError extends ConflictError {
  constructor(slug: string) {
    super(`Academy slug "${slug}" is already in use`);
  }
}
