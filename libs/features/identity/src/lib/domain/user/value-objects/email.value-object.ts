import { ValueObject } from '@lms/shared-kernel';
import { InvalidEmailError } from '../../errors/invalid-email.error';

interface EmailProps {
  value: string;
}

export class Email extends ValueObject<EmailProps> {
  private static readonly EMAIL_REGEX =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  private static readonly MAX_LENGTH = 255;

  private constructor(props: EmailProps) {
    super(props);
  }

  /**
   * Factory method to create and validate a canonical Email Value Object.
   * Trims whitespace and converts to lowercase.
   * Throws InvalidEmailError if the format or length is invalid.
   */
  static create(rawEmail: string): Email {
    if (!rawEmail || typeof rawEmail !== 'string') {
      throw new InvalidEmailError(String(rawEmail));
    }

    const normalized = rawEmail.trim().toLowerCase();

    if (normalized.length === 0 || normalized.length > this.MAX_LENGTH) {
      throw new InvalidEmailError(rawEmail);
    }

    if (!this.EMAIL_REGEX.test(normalized)) {
      throw new InvalidEmailError(rawEmail);
    }

    return new Email({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }

  override toString(): string {
    return this.value;
  }
}
