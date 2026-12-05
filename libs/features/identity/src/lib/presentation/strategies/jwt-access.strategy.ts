import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';
import type { AccessTokenPayload } from '../../application/ports/token.service';
import type { AuthenticatedPrincipal } from '../auth/principals';
import { STRATEGY } from '../auth/strategy-names';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(
  Strategy,
  STRATEGY.JWT,
) {
  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.auth.jwtAccessSecret,
    });
  }

  validate(payload: AccessTokenPayload): AuthenticatedPrincipal {
    return {
      userId: payload.sub,
      sessionId: payload.sessionId,
      email: payload.email,
    };
  }
}
