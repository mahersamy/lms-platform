import { Entity } from '@lms/shared-kernel';
import { InvalidAcademyError } from '../errors/invalid-academy.error';
import { AcademyRole } from './academy-role.enum';
import { MembershipStatus } from './membership-status.enum';

export interface CreateOwnerMembershipProps {
  academyId: string;
  userId: string;
  joinedAt?: Date;
}

export interface ReconstituteMembershipProps {
  id: string;
  academyId: string;
  userId: string;
  role: AcademyRole;
  status: MembershipStatus;
  joinedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AcademyMembership Entity
 *
 * Connects a global User ID to an Academy with a scoped role and status.
 * An ACTIVE membership with role OWNER is the single source of truth for ownership.
 */
export class AcademyMembership extends Entity<string | null> {
  private readonly _academyId: string;
  private readonly _userId: string;
  private _role: AcademyRole;
  private _status: MembershipStatus;
  private _joinedAt: Date | null;
  private readonly _createdAt: Date | null;
  private readonly _updatedAt: Date | null;

  private constructor(
    id: string | null,
    academyId: string,
    userId: string,
    role: AcademyRole,
    status: MembershipStatus,
    joinedAt: Date | null,
    createdAt: Date | null,
    updatedAt: Date | null,
  ) {
    super(id);
    this._academyId = academyId;
    this._userId = userId;
    this._role = role;
    this._status = status;
    this._joinedAt = joinedAt;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static createOwner(props: CreateOwnerMembershipProps): AcademyMembership {
    if (!props.academyId?.trim()) {
      throw new InvalidAcademyError('Membership academyId is required');
    }
    if (!props.userId?.trim()) {
      throw new InvalidAcademyError('Membership userId is required');
    }

    return new AcademyMembership(
      null,
      props.academyId,
      props.userId,
      AcademyRole.OWNER,
      MembershipStatus.ACTIVE,
      props.joinedAt ?? new Date(),
      null,
      null,
    );
  }

  static reconstitute(props: ReconstituteMembershipProps): AcademyMembership {
    return new AcademyMembership(
      props.id,
      props.academyId,
      props.userId,
      props.role,
      props.status,
      props.joinedAt,
      props.createdAt,
      props.updatedAt,
    );
  }

  activate(joinedAt: Date = new Date()): void {
    if (this._status === MembershipStatus.REVOKED) {
      throw new InvalidAcademyError('Revoked membership cannot be activated directly');
    }
    this._status = MembershipStatus.ACTIVE;
    this._joinedAt ??= joinedAt;
  }

  suspend(): void {
    if (this._status !== MembershipStatus.ACTIVE) {
      throw new InvalidAcademyError('Only active memberships can be suspended');
    }
    this._status = MembershipStatus.SUSPENDED;
  }

  revoke(): void {
    if (this._status === MembershipStatus.REVOKED) {
      throw new InvalidAcademyError('Membership is already revoked');
    }
    this._status = MembershipStatus.REVOKED;
  }

  get academyId(): string {
    return this._academyId;
  }

  get userId(): string {
    return this._userId;
  }

  get role(): AcademyRole {
    return this._role;
  }

  get status(): MembershipStatus {
    return this._status;
  }

  get joinedAt(): Date | null {
    return this._joinedAt;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }

  get isActive(): boolean {
    return this._status === MembershipStatus.ACTIVE;
  }

  get isOwner(): boolean {
    return this._role === AcademyRole.OWNER;
  }
}
