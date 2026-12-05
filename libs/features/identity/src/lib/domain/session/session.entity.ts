import { Entity } from '@lms/shared-kernel';
import { InvalidSessionError } from '../errors/invalid-session.error';

export interface CreateSessionProps {
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
}

export interface ReconstituteSessionProps {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Session extends Entity<string | null> {
  private readonly _userId: string;
  private _refreshTokenHash: string;
  private _expiresAt: Date;
  private _revokedAt: Date | null;
  private readonly _createdAt: Date | null;
  private readonly _updatedAt: Date | null;

  private constructor(
    id: string | null,
    userId: string,
    refreshTokenHash: string,
    expiresAt: Date,
    revokedAt: Date | null,
    createdAt: Date | null,
    updatedAt: Date | null,
  ) {
    super(id);
    this._userId = userId;
    this._refreshTokenHash = refreshTokenHash;
    this._expiresAt = expiresAt;
    this._revokedAt = revokedAt;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: CreateSessionProps): Session {
    Session.assertValidUserIdAndHash(props.userId, props.refreshTokenHash);
    if (!Session.isValidDate(props.expiresAt)) {
      throw new InvalidSessionError('Session expiresAt must be a valid Date');
    }

    return new Session(
      null,
      props.userId.trim(),
      props.refreshTokenHash.trim(),
      props.expiresAt,
      null,
      null,
      null,
    );
  }

  static reconstitute(props: ReconstituteSessionProps): Session {
    if (typeof props.id !== 'string' || props.id.trim().length === 0) {
      throw new InvalidSessionError('Reconstituted session must have a valid id');
    }

    Session.assertValidUserIdAndHash(props.userId, props.refreshTokenHash);

    if (
      !Session.isValidDate(props.expiresAt) ||
      !Session.isValidDate(props.createdAt) ||
      !Session.isValidDate(props.updatedAt)
    ) {
      throw new InvalidSessionError('Reconstituted session has invalid dates');
    }

    if (props.revokedAt !== null && !Session.isValidDate(props.revokedAt)) {
      throw new InvalidSessionError('Invalid revokedAt timestamp');
    }

    return new Session(
      props.id,
      props.userId,
      props.refreshTokenHash,
      props.expiresAt,
      props.revokedAt,
      props.createdAt,
      props.updatedAt,
    );
  }

  private static assertValidUserIdAndHash(
    userId: string,
    refreshTokenHash: string,
  ): void {
    if (typeof userId !== 'string' || userId.trim().length === 0) {
      throw new InvalidSessionError('Session must belong to a valid userId');
    }

    if (
      typeof refreshTokenHash !== 'string' ||
      refreshTokenHash.trim().length === 0
    ) {
      throw new InvalidSessionError('Session refreshTokenHash is required');
    }
  }

  private static isValidDate(value: unknown): value is Date {
    return value instanceof Date && !Number.isNaN(value.getTime());
  }

  get userId(): string {
    return this._userId;
  }

  get refreshTokenHash(): string {
    return this._refreshTokenHash;
  }

  get expiresAt(): Date {
    return this._expiresAt;
  }

  get revokedAt(): Date | null {
    return this._revokedAt;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }

  isExpired(now: Date = new Date()): boolean {
    return this._expiresAt.getTime() <= now.getTime();
  }

  isRevoked(): boolean {
    return this._revokedAt !== null;
  }

  isActive(now: Date = new Date()): boolean {
    return !this.isRevoked() && !this.isExpired(now);
  }

  rotate(
    newRefreshTokenHash: string,
    newExpiresAt: Date,
    now: Date = new Date(),
  ): void {
    if (!this.isActive(now)) {
      throw new InvalidSessionError('Cannot rotate an expired or revoked session');
    }

    if (
      typeof newRefreshTokenHash !== 'string' ||
      newRefreshTokenHash.trim().length === 0
    ) {
      throw new InvalidSessionError('New refreshTokenHash is required');
    }

    if (!Session.isValidDate(newExpiresAt)) {
      throw new InvalidSessionError('New expiresAt must be a valid Date');
    }

    this._refreshTokenHash = newRefreshTokenHash.trim();
    this._expiresAt = newExpiresAt;
  }

  revoke(revokedAt: Date = new Date()): void {
    if (this._revokedAt !== null) {
      return;
    }

    if (!Session.isValidDate(revokedAt)) {
      throw new InvalidSessionError('Invalid revokedAt timestamp');
    }

    this._revokedAt = revokedAt;
  }
}
