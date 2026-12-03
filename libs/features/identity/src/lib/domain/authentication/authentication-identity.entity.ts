import { Entity } from '@lms/shared-kernel';
import { InvalidAuthenticationIdentityError } from '../errors/invalid-authentication-identity.error';
import type { Email } from '../user/value-objects/email.value-object';
import { AuthenticationProvider } from './authentication-provider.enum';

export interface CreateEmailPasswordIdentityProps {
  userId: string;
  email: Email;
  passwordHash: string;
}

export interface CreateAuthenticationIdentityProps {
  userId: string;
  provider: AuthenticationProvider;
  providerSubject: string;
  passwordHash: string | null;
}

export interface ReconstituteAuthenticationIdentityProps {
  id: string;
  userId: string;
  provider: AuthenticationProvider;
  providerSubject: string;
  passwordHash: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AuthenticationIdentity Entity
 *
 * Represents an authentication method linked to a global User.
 * Kept separate from the User aggregate so global identity remains decoupled
 * from provider-specific credentials.
 */
export class AuthenticationIdentity extends Entity<string | null> {
  private readonly _userId: string;
  private readonly _provider: AuthenticationProvider;
  private readonly _providerSubject: string;
  private readonly _passwordHash: string | null;
  private readonly _createdAt: Date | null;
  private readonly _updatedAt: Date | null;

  private constructor(
    id: string | null,
    userId: string,
    provider: AuthenticationProvider,
    providerSubject: string,
    passwordHash: string | null,
    createdAt: Date | null,
    updatedAt: Date | null,
  ) {
    super(id);
    this._userId = userId;
    this._provider = provider;
    this._providerSubject = providerSubject;
    this._passwordHash = passwordHash;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  /**
   * Creates an EMAIL_PASSWORD authentication identity using the user's normalized email
   * as the providerSubject.
   */
  static createEmailPassword(
    props: CreateEmailPasswordIdentityProps,
  ): AuthenticationIdentity {
    return AuthenticationIdentity.create({
      userId: props.userId,
      provider: AuthenticationProvider.EMAIL_PASSWORD,
      providerSubject: props.email.value,
      passwordHash: props.passwordHash,
    });
  }

  /**
   * Creates a new unsaved AuthenticationIdentity and validates provider invariants.
   */
  static create(
    props: CreateAuthenticationIdentityProps,
  ): AuthenticationIdentity {
    AuthenticationIdentity.assertValidState(props);

    const normalizedSubject =
      props.provider === AuthenticationProvider.EMAIL_PASSWORD
        ? props.providerSubject.trim().toLowerCase()
        : props.providerSubject.trim();

    return new AuthenticationIdentity(
      null,
      props.userId.trim(),
      props.provider,
      normalizedSubject,
      props.passwordHash,
      null,
      null,
    );
  }

  /**
   * Reconstitutes a persisted AuthenticationIdentity from storage.
   */
  static reconstitute(
    props: ReconstituteAuthenticationIdentityProps,
  ): AuthenticationIdentity {
    if (typeof props.id !== 'string' || props.id.trim().length === 0) {
      throw new InvalidAuthenticationIdentityError(
        'Reconstituted authentication identity must have a valid id',
      );
    }

    if (
      !AuthenticationIdentity.isValidDate(props.createdAt) ||
      !AuthenticationIdentity.isValidDate(props.updatedAt)
    ) {
      throw new InvalidAuthenticationIdentityError(
        'Reconstituted authentication identity must have valid timestamps',
      );
    }

    AuthenticationIdentity.assertValidState(props);

    return new AuthenticationIdentity(
      props.id,
      props.userId,
      props.provider,
      props.providerSubject,
      props.passwordHash,
      props.createdAt,
      props.updatedAt,
    );
  }

  private static assertValidState(
    props: CreateAuthenticationIdentityProps,
  ): void {
    if (typeof props.userId !== 'string' || props.userId.trim().length === 0) {
      throw new InvalidAuthenticationIdentityError(
        'Authentication identity must belong to a valid userId',
      );
    }

    if (
      typeof props.providerSubject !== 'string' ||
      props.providerSubject.trim().length === 0
    ) {
      throw new InvalidAuthenticationIdentityError(
        'Provider subject must not be empty',
      );
    }

    if (props.provider === AuthenticationProvider.EMAIL_PASSWORD) {
      if (
        typeof props.passwordHash !== 'string' ||
        props.passwordHash.trim().length === 0
      ) {
        throw new InvalidAuthenticationIdentityError(
          'Password hash is required for EMAIL_PASSWORD provider',
        );
      }
      return;
    }

    if (props.passwordHash !== null) {
      throw new InvalidAuthenticationIdentityError(
        `Password hash must be null for provider ${props.provider}`,
      );
    }
  }

  private static isValidDate(value: unknown): value is Date {
    return value instanceof Date && !Number.isNaN(value.getTime());
  }

  get userId(): string {
    return this._userId;
  }

  get provider(): AuthenticationProvider {
    return this._provider;
  }

  get providerSubject(): string {
    return this._providerSubject;
  }

  get passwordHash(): string | null {
    return this._passwordHash;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }
}
