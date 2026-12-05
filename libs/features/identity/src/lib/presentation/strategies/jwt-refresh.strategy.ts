import { timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../application/ports/session.repository';
import {
  TOKEN_SERVICE,
  type RefreshTokenPayload,
  type TokenService,
} from '../../application/ports/token.service';
import { InvalidSessionError } from '../../domain';
import type { RefreshPrincipal } from '../auth/principals';
import { STRATEGY } from '../auth/strategy-names';

interface CookieRequest {
  cookies?: Record<string, unknown>;
}

function extractRefreshCookie(
  req: CookieRequest | undefined,
  cookieName: string,
): string | null {
  const token = req?.cookies?.[cookieName];
  return typeof token === 'string' && token.trim().length > 0 ? token : null;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  STRATEGY.JWT_REFRESH,
) {
  private readonly cookieName: string;

  constructor(
    @Inject(APP_CONFIG) config: AppConfig,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: TokenService,
  ) {
    const cookieName = config.auth.refreshCookie.name;
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: CookieRequest) => extractRefreshCookie(req, cookieName),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.auth.jwtRefreshSecret,
      passReqToCallback: true,
    });
    this.cookieName = cookieName;
  }

  async validate(
    req: CookieRequest,
    payload: RefreshTokenPayload,
  ): Promise<RefreshPrincipal> {
    const refreshToken = extractRefreshCookie(req, this.cookieName)!;

    const session = await this.sessionRepository.findById(payload.sessionId);
    if (!session?.isActive() || session.userId !== payload.sub) {
      throw new InvalidSessionError();
    }

    const presentedHash = this.tokenService.hashRefreshToken(refreshToken);
    if (!this.hashesMatch(session.refreshTokenHash, presentedHash)) {
      throw new InvalidSessionError();
    }

    return {
      userId: payload.sub,
      sessionId: payload.sessionId,
      tokenId: payload.jti,
      refreshToken,
    };
  }

  private hashesMatch(storedHash: string, presentedHash: string): boolean {
    const storedBuf = Buffer.from(storedHash, 'utf8');
    const presentedBuf = Buffer.from(presentedHash, 'utf8');

    if (storedBuf.length !== presentedBuf.length) {
      return false;
    }

    return timingSafeEqual(storedBuf, presentedBuf);
  }
}
