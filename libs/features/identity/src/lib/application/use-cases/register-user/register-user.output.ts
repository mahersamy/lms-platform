import type { UserStatus } from '../../../domain';

export interface RegisterUserOutput {
  id: string;
  email: string;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  createdAt: Date | null;
}
