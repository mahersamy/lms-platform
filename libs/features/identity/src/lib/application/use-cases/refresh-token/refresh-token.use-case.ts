import { Inject, Injectable } from '@nestjs/common';
import { TransactionManager } from '@lms/infra-database';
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
    private readonly transactionManager: TransactionManager,
  ) {}

  async execute(input: RefreshTokenInput): Promise<LoginSessionOutput> {
    if (
      typeof input.refreshToken !== 'string' ||
      input.refreshToken.trim().length === 0
    ) {
      throw new InvalidCredentialsError('Refresh token is required');
    }

    const claims = await this.tokenService.verifyRefreshToken(
      input.refreshToken,
    );
    const expectedRefreshTokenHash = this.tokenService.hashRefreshToken(
      input.refreshToken,
    );

    const newRefreshToken = await this.tokenService.issueRefreshToken({
      sub: claims.sub,
      sessionId: claims.sessionId,
    });
    const newRefreshTokenHash = this.tokenService.hashRefreshToken(
      newRefreshToken.token,
    );

    return this.transactionManager.run(async () => {
      const now = new Date();
      const rotatedSession = await this.sessionRepository.rotateRefreshToken({
        sessionId: claims.sessionId,
        expectedRefreshTokenHash,
        newRefreshTokenHash,
        newExpiresAt: newRefreshToken.expiresAt,
        now,
      });

      if (!rotatedSession || !rotatedSession.id) {
        throw new InvalidSessionError();
      }

      const user = await this.userRepository.findById(claims.sub);
      if (!user || !user.id) {
        throw new InvalidCredentialsError();
      }

      if (
        user.status === UserStatus.SUSPENDED ||
        user.status === UserStatus.DEACTIVATED
      ) {
        await this.sessionRepository.revokeById(rotatedSession.id, now);
        throw new AccountDisabledError();
      }

      const accessToken = await this.tokenService.issueAccessToken({
        sub: user.id,
        sessionId: rotatedSession.id,
        email: user.email.value,
      });

      return {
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
      };
    });
  }
}
