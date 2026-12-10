import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import {
  TRANSACTION_MANAGER,
  type TransactionManager,
} from '@lms/shared-transaction';
import { Session } from '../../../domain';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../ports/session.repository';
import { TOKEN_SERVICE, type TokenService } from '../../ports/token.service';
import type { LoginUserInput } from '../login-user/login-user.input';
import type { LoginUserOutput } from '../login-user/login-user.output';
import { LoginUserUseCase } from '../login-user/login-user.use-case';
import type { LoginSessionOutput } from './login-session.output';

@Injectable()
export class LoginSessionUseCase {
  constructor(
    private readonly loginUserUseCase: LoginUserUseCase,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: TokenService,
    @Inject(TRANSACTION_MANAGER)
    private readonly transactionManager: TransactionManager,
  ) {}

  async execute(input: LoginUserInput): Promise<LoginSessionOutput> {
    const user = await this.loginUserUseCase.execute(input);
    return this.createSessionForUser(user);
  }

  async createSessionForUser(
    user: LoginUserOutput,
  ): Promise<LoginSessionOutput> {
    return this.transactionManager.runInTransaction(async () => {
      const initialExpiresAt = this.tokenService.getRefreshTokenExpiresAt();
      // Create the session row first so PostgreSQL generates the session UUID inside the transaction.
      const pendingSession = await this.sessionRepository.save(
        Session.create({
          userId: user.id,
          refreshTokenHash: `pending:${randomUUID()}`,
          expiresAt: initialExpiresAt,
        }),
      );

      if (!pendingSession.id) {
        throw new Error('Persisted session is missing a database-generated ID');
      }

      const [accessToken, refreshToken] = await Promise.all([
        this.tokenService.issueAccessToken({
          sub: user.id,
          sessionId: pendingSession.id,
          email: user.email,
        }),
        this.tokenService.issueRefreshToken({
          sub: user.id,
          sessionId: pendingSession.id,
        }),
      ]);

      const refreshTokenHash = this.tokenService.hashRefreshToken(
        refreshToken.token,
      );

      pendingSession.rotate(refreshTokenHash, refreshToken.expiresAt);
      const savedSession = await this.sessionRepository.save(pendingSession);

      if (!savedSession.id) {
        throw new Error('Persisted session is missing a database-generated ID');
      }

      return {
        accessToken: accessToken.token,
        accessTokenExpiresAt: accessToken.expiresAt,
        refreshToken: refreshToken.token,
        refreshTokenExpiresAt: refreshToken.expiresAt,
        sessionId: savedSession.id,
        user,
      };
    });
  }
}
