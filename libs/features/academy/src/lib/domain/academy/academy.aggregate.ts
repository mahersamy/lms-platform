import { AggregateRoot } from '@lms/shared-kernel';
import { InvalidAcademyLifecycleTransitionError } from '../errors/invalid-academy-lifecycle-transition.error';
import { InvalidAcademyError } from '../errors/invalid-academy.error';
import { AcademySlug } from '../value-objects/academy-slug.value-object';
import { AcademyStatus } from './academy-status.enum';

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 120;

const ALLOWED_TRANSITIONS: Readonly<Record<AcademyStatus, readonly AcademyStatus[]>> = {
  [AcademyStatus.PENDING]: [AcademyStatus.ACTIVE, AcademyStatus.SUSPENDED],
  [AcademyStatus.ACTIVE]: [AcademyStatus.SUSPENDED, AcademyStatus.ARCHIVED],
  [AcademyStatus.SUSPENDED]: [AcademyStatus.ACTIVE, AcademyStatus.ARCHIVED],
  [AcademyStatus.ARCHIVED]: [],
};

export interface CreateAcademyProps {
  name: string;
  slug: AcademySlug;
  description?: string | null;
  logo?: string | null;
}

export interface ReconstituteAcademyProps {
  id: string;
  name: string;
  slug: AcademySlug;
  description: string | null;
  logo: string | null;
  status: AcademyStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateAcademyProfileProps {
  name?: string;
  description?: string | null;
  logo?: string | null;
}

/**
 * Academy Aggregate Root
 *
 * Represents the tenant boundary for academy-scoped data and enforces
 * Academy profile invariants and lifecycle transitions.
 */
export class Academy extends AggregateRoot<string | null> {
  private _name: string;
  private readonly _slug: AcademySlug;
  private _description: string | null;
  private _logo: string | null;
  private _status: AcademyStatus;
  private readonly _createdAt: Date | null;
  private readonly _updatedAt: Date | null;

  private constructor(
    id: string | null,
    name: string,
    slug: AcademySlug,
    description: string | null,
    logo: string | null,
    status: AcademyStatus,
    createdAt: Date | null,
    updatedAt: Date | null,
  ) {
    super(id);
    this._name = name;
    this._slug = slug;
    this._description = description;
    this._logo = logo;
    this._status = status;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: CreateAcademyProps): Academy {
    const normalizedName = Academy.validateAndNormalizeName(props.name);
    const description = Academy.normalizeOptionalText(props.description);
    const logo = Academy.normalizeOptionalText(props.logo);

    return new Academy(
      null,
      normalizedName,
      props.slug,
      description,
      logo,
      AcademyStatus.PENDING,
      null,
      null,
    );
  }

  static reconstitute(props: ReconstituteAcademyProps): Academy {
    return new Academy(
      props.id,
      props.name,
      props.slug,
      props.description,
      props.logo,
      props.status,
      props.createdAt,
      props.updatedAt,
    );
  }

  private static validateAndNormalizeName(rawName: string): string {
    if (typeof rawName !== 'string') {
      throw new InvalidAcademyError('Academy name is required');
    }

    const trimmed = rawName.trim();
    if (trimmed.length < MIN_NAME_LENGTH || trimmed.length > MAX_NAME_LENGTH) {
      throw new InvalidAcademyError(
        `Academy name must be between ${MIN_NAME_LENGTH} and ${MAX_NAME_LENGTH} characters`,
      );
    }

    return trimmed;
  }

  private static normalizeOptionalText(value?: string | null): string | null {
    if (value == null) {
      return null;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private transitionTo(targetStatus: AcademyStatus): void {
    const allowed = ALLOWED_TRANSITIONS[this._status];
    if (!allowed.includes(targetStatus)) {
      throw new InvalidAcademyLifecycleTransitionError(this._status, targetStatus);
    }
    this._status = targetStatus;
  }

  activate(): void {
    this.transitionTo(AcademyStatus.ACTIVE);
  }

  suspend(): void {
    this.transitionTo(AcademyStatus.SUSPENDED);
  }

  archive(): void {
    this.transitionTo(AcademyStatus.ARCHIVED);
  }

  updateProfile(props: UpdateAcademyProfileProps): void {
    if (this._status === AcademyStatus.ARCHIVED) {
      throw new InvalidAcademyError('Archived academy profile cannot be updated');
    }

    if (props.name !== undefined) {
      this._name = Academy.validateAndNormalizeName(props.name);
    }
    if (props.description !== undefined) {
      this._description = Academy.normalizeOptionalText(props.description);
    }
    if (props.logo !== undefined) {
      this._logo = Academy.normalizeOptionalText(props.logo);
    }
  }

  get name(): string {
    return this._name;
  }

  get slug(): AcademySlug {
    return this._slug;
  }

  get description(): string | null {
    return this._description;
  }

  get logo(): string | null {
    return this._logo;
  }

  get status(): AcademyStatus {
    return this._status;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }

  get isActive(): boolean {
    return this._status === AcademyStatus.ACTIVE;
  }
}
