export const USER_ELIGIBILITY_READER = Symbol('USER_ELIGIBILITY_READER');

export interface UserEligibility {
  readonly id: string;
  readonly canCreateAcademy: boolean;
  readonly isBlocked: boolean;
}

/**
 * Narrow cross-feature read contract implemented by Identity so downstream
 * features (e.g., Academy) can verify user existence and global eligibility
 * without importing Identity internals.
 */
export interface UserEligibilityReader {
  checkEligibility(userId: string): Promise<UserEligibility | null>;
}
