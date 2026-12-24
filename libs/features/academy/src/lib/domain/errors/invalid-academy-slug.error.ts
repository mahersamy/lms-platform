import { DomainError } from '@lms/shared-kernel';

export class InvalidAcademySlugError extends DomainError {
  constructor(slug: string) {
    super(
      `Invalid academy slug "${slug}": must be 3-63 lowercase alphanumeric characters or single hyphens`,
      'VALIDATION',
    );
  }
}
