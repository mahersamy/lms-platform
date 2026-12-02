import { AggregateRoot } from '@lms/shared-kernel';
import { UserStatus } from './user-status.enum';
import { Email } from './value-objects/email.value-object';
import { InvalidUserLifecycleTransitionError } from '../errors/invalid-user-lifecycle-transition.error';

export interface UserRegistrationProps {
  email: Email;
}

export interface ReconstituteUserInput {
  id: string;
  email: Email;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  suspensionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User Aggregate Root
 *
 * Owns the global LearnHub user identity, lifecycle status,
 * and email verification state.
 */
export class User extends AggregateRoot<string | null> {
  private _email: Email;
  private _status: UserStatus;
  private _emailVerifiedAt: Date | null;
  private _createdAt: Date | null;
  private _updatedAt: Date | null;
  private _suspensionReason: string | null;

  private constructor(
    id: string | null,
    email: Email,
    status: UserStatus,
    emailVerifiedAt: Date | null,
    suspensionReason: string | null,
    createdAt: Date | null,
    updatedAt: Date | null,
  ) {
    super(id);
    this._email = email;
    this._status = status;
    this._emailVerifiedAt = emailVerifiedAt;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
    this._suspensionReason = suspensionReason;
  }

  /**
   * Factory method to register a new user.
   *
   * Business Rules:
   * 1. Registration initially requires email only.
   * 2. Starts with status PENDING_VERIFICATION.
   * 3. emailVerifiedAt starts as null.
   * 4. ID is null prior to database persistence (PostgreSQL generates the UUID).
   */
  static register(props: UserRegistrationProps): User {
    return new User(
      null,
      props.email,
      UserStatus.PENDING_VERIFICATION,
      null,
      null,
      null,
      null,
    );
  }

  /**
   * Reconstitutes an existing persisted User aggregate from storage.
   */
  static reconstitute(input: ReconstituteUserInput): User {
    return new User(
      input.id,
      input.email,
      input.status,
      input.emailVerifiedAt,
      input.suspensionReason,
      input.createdAt,
      input.updatedAt,
    );
  }

  get email(): Email {
    return this._email;
  }

  get status(): UserStatus {
    return this._status;
  }

  get emailVerifiedAt(): Date | null {
    return this._emailVerifiedAt;
  }

  get isEmailVerified(): boolean {
    return this._emailVerifiedAt !== null;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }

  get suspensionReason(): string | null {
    return this._suspensionReason;
  }

  /**
   * Verifies the user email and transitions account to ACTIVE.
   *
   * Invariant: A user cannot become ACTIVE before email verification.
   */
  verifyEmail(verifiedAt: Date = new Date()): void {
    if (this._status !== UserStatus.PENDING_VERIFICATION) {
      throw new InvalidUserLifecycleTransitionError(
        this._status,
        UserStatus.ACTIVE,
        'Email verification is only allowed for pending users',
      );
    }

    this._emailVerifiedAt = verifiedAt;
    this._status = UserStatus.ACTIVE;
  }

  /**
   * Suspends an active user account due to platform action or security policy.
   *
   * Invariant: Suspending a verified user must NOT clear emailVerifiedAt.
   */
  suspend(reason: string): void {
    if (this._status !== UserStatus.ACTIVE) {
      throw new InvalidUserLifecycleTransitionError(
        this._status,
        UserStatus.SUSPENDED,
        reason ?? 'Only ACTIVE accounts can be suspended',
      );
    }

    const normalizedReason = reason?.trim();

    if (!normalizedReason) {
      throw new InvalidUserLifecycleTransitionError(
        this._status,
        UserStatus.SUSPENDED,
        'Suspension reason is required',
      );
    }

    this._suspensionReason = normalizedReason;
    this._status = UserStatus.SUSPENDED;
  }

  /**
   * Reinstates a suspended user account back to ACTIVE.
   */
  reinstate(): void {
    if (this._status !== UserStatus.SUSPENDED) {
      throw new InvalidUserLifecycleTransitionError(
        this._status,
        UserStatus.ACTIVE,
        'Only SUSPENDED accounts can be reinstated',
      );
    }

    if (!this.isEmailVerified) {
      throw new InvalidUserLifecycleTransitionError(
        this._status,
        UserStatus.ACTIVE,
        'Cannot reinstate an account without email verification',
      );
    }

    this._status = UserStatus.ACTIVE;
    this._suspensionReason = null;
  }

  /**
   * Deactivates the user account (from ACTIVE, SUSPENDED, or PENDING_VERIFICATION).
   */
  deactivate(): void {
    if (this._status === UserStatus.DEACTIVATED) {
      return;
    }

    this._status = UserStatus.DEACTIVATED;
  }
}
