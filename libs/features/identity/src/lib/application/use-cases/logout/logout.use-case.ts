import { Inject, Injectable } from '@nestjs/common';
import { InvalidCredentialsError } from '../../errors/invalid-credentials.error';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../ports/session.repository';
import { TOKEN_SERVICE, type TokenService } from '../../ports/token.service';
import type { LogoutInput } from './logout.input';

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: TokenService,
  ) {}

  async execute(input: LogoutInput): Promise<void> {
    if ('sessionId' in input) {
      if (typeof input.sessionId !== 'string' || input.sessionId.trim().length === 0) {
        throw new InvalidCredentialsError('Session ID is required');
      }
      await this.sessionRepository.revokeById(input.sessionId, new Date());
      return;
    }

    if (
      typeof input.refreshToken !== 'string' ||
      input.refreshToken.trim().length === 0
    ) {
      throw new InvalidCredentialsError('Refresh token is required');
    }

    const claims = await this.tokenService.verifyRefreshToken(
      input.refreshToken,
    );

    await this.sessionRepository.revokeById(claims.sessionId, new Date());
  }
}
