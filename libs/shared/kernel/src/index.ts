// Domain primitives
export { Entity } from './lib/domain/entity';
export { AggregateRoot } from './lib/domain/aggregate-root';
export { ValueObject } from './lib/domain/value-object';
export type { DomainEvent } from './lib/domain/domain-event';
export type { Repository } from './lib/domain/repository.interface';

// Error base
export { DomainError } from './lib/errors/domain-error';
export { NotFoundError, ConflictError, ReferenceError } from './lib/errors/common.errors';

// Types / utilities
export { Result } from './lib/types/result';

// Auth contracts
export type { AuthenticatedPrincipal } from './lib/auth/authenticated-principal';
export {
  USER_ELIGIBILITY_READER,
  type UserEligibility,
  type UserEligibilityReader,
} from './lib/auth/user-eligibility.port';

