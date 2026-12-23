import { Inject, Injectable } from '@nestjs/common';
import {
  TRANSACTION_MANAGER,
  type TransactionManager,
} from '@lms/shared-transaction';
import { InvalidSessionError, UserStatus } from '../../../domain';
import { AccountDisabledError } from '../../errors/account-disabled.error';
import { InvalidCredentialsError } from '../../errors/invalid-credentials.error';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../ports/session.repository';
import { TOKEN_SERVICE, type TokenService } from '../../ports/token.service';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../ports/user.repository';
import type { LoginSessionOutput } from '../login-session/login-session.output';
import type { RefreshTokenInput } from './refresh-token.input';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: TokenService,
    @Inject(TRANSACTION_MANAGER)
    private readonly transactionManager: TransactionManager,
  ) {}

  async execute(input: RefreshTokenInput): Promise<LoginSessionOutput> {
    const expectedRefreshTokenHash = this.tokenService.hashRefreshToken(
      input.refreshToken,
    );

    const newRefreshToken = await this.tokenService.issueRefreshToken({
      sub: input.userId,
      sessionId: input.sessionId,
    });
    const newRefreshTokenHash = this.tokenService.hashRefreshToken(
      newRefreshToken.token,
    );

    const result = await this.transactionManager.runInTransaction<
      { disabled: true } | { disabled: false; output: LoginSessionOutput }
    >(async () => {
      const now = new Date();
      const rotatedSession = await this.sessionRepository.rotateRefreshToken({
        sessionId: input.sessionId,
        expectedRefreshTokenHash,
        newRefreshTokenHash,
        newExpiresAt: newRefreshToken.expiresAt,
        now,
      });

      if (!rotatedSession || !rotatedSession.id) {
        throw new InvalidSessionError();
      }

      const user = await this.userRepository.findById(input.userId);
      if (!user || !user.id) {
        throw new InvalidCredentialsError();
      }

      // Return before throwing so the transaction commits session revocation
      // instead of rolling it back when AccountDisabledError is thrown.
      // Note: under READ COMMITTED, an admin suspension occurring concurrently
      // after findById() is enforced on the next /me or /refresh request.
      if (
        user.status === UserStatus.SUSPENDED ||
        user.status === UserStatus.DEACTIVATED
      ) {
        await this.sessionRepository.revokeById(rotatedSession.id, now);
        return { disabled: true };
      }

      const accessToken = await this.tokenService.issueAccessToken({
        sub: user.id,
        sessionId: rotatedSession.id,
        email: user.email.value,
      });

      return {
        disabled: false,
        output: {
          accessToken: accessToken.token,
          accessTokenExpiresAt: accessToken.expiresAt,
          refreshToken: newRefreshToken.token,
          refreshTokenExpiresAt: newRefreshToken.expiresAt,
          sessionId: rotatedSession.id,
          user: {
            id: user.id,
            email: user.email.value,
            status: user.status,
            emailVerifiedAt: user.emailVerifiedAt,
            isEmailVerified: user.isEmailVerified,
            canAccessProtectedFeatures: user.status === UserStatus.ACTIVE,
          },
        },
      };
    });

    if (result.disabled) {
      throw new AccountDisabledError();
    }

    return result.output;
  }
}
