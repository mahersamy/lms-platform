import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';
import type { RefreshTokenPayload } from '../../application/ports/token.service';
import type { RefreshTokenInput } from '../../application/use-cases/refresh-token/refresh-token.input';
import { STRATEGY } from './strategy-names';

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

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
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

  validate(req: CookieRequest, payload: RefreshTokenPayload): RefreshTokenInput {
    return {
      userId: payload.sub,
      sessionId: payload.sessionId,
      refreshToken: extractRefreshCookie(req, this.cookieName)!,
    };
  }
}
