import type { Repository } from '@lms/shared-kernel';
import type { Session } from '../../domain';

export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');

export interface RotateRefreshTokenInput {
  sessionId: string;
  expectedRefreshTokenHash: string;
  newRefreshTokenHash: string;
  newExpiresAt: Date;
  now: Date;
}

export interface SessionRepository extends Repository<Session> {
  rotateRefreshToken(input: RotateRefreshTokenInput): Promise<Session | null>;

  revokeById(sessionId: string, revokedAt: Date): Promise<void>;
}
