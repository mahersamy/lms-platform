import { ValueObject } from '@lms/shared-kernel';
import { InvalidAcademySlugError } from '../errors/invalid-academy-slug.error';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MIN_SLUG_LENGTH = 3;
const MAX_SLUG_LENGTH = 63;

interface AcademySlugProps {
  value: string;
}

export class AcademySlug extends ValueObject<AcademySlugProps> {
  private constructor(props: AcademySlugProps) {
    super(props);
  }

  static create(rawSlug: string): AcademySlug {
    if (typeof rawSlug !== 'string') {
      throw new InvalidAcademySlugError(String(rawSlug));
    }

    const normalized = rawSlug.trim().toLowerCase();
    if (
      normalized.length < MIN_SLUG_LENGTH ||
      normalized.length > MAX_SLUG_LENGTH ||
      !SLUG_REGEX.test(normalized)
    ) {
      throw new InvalidAcademySlugError(rawSlug);
    }

    return new AcademySlug({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }

  override toString(): string {
    return this.props.value;
  }
}
