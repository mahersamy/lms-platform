import type { UserStatus } from '../../../domain';

export interface LoginUserOutput {
  id: string;
  email: string;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  isEmailVerified: boolean;
  canAccessProtectedFeatures: boolean;
}
