import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';
import { HashService } from '@lms/infra-crypto';
import { InvalidCredentialsError } from '../../application/errors/invalid-credentials.error';
import type {
  AccessTokenPayload,
  IssuedToken,
  RefreshTokenPayload,
  TokenService,
} from '../../application/ports/token.service';

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly hashService: HashService,
    @Inject(APP_CONFIG)
    private readonly config: AppConfig,
  ) {}

  async issueAccessToken(payload: AccessTokenPayload): Promise<IssuedToken> {
    const ttlSeconds = this.config.auth.accessTokenTtlSeconds;
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    const token = await this.jwtService.signAsync(payload, {
      secret: this.config.auth.jwtAccessSecret,
      expiresIn: ttlSeconds,
    });

    return { token, expiresAt };
  }

  async issueRefreshToken(
    payload: Omit<RefreshTokenPayload, 'jti'>,
  ): Promise<IssuedToken> {
    const ttlSeconds = this.config.auth.refreshTokenTtlSeconds;
    const expiresAt = this.getRefreshTokenExpiresAt();

    const fullPayload: RefreshTokenPayload = {
      ...payload,
      jti: randomUUID(),
    };

    const token = await this.jwtService.signAsync(fullPayload, {
      secret: this.config.auth.jwtRefreshSecret,
      expiresIn: ttlSeconds,
    });

    return { token, expiresAt };
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    try {
      return await this.jwtService.verifyAsync<AccessTokenPayload>(token, {
        secret: this.config.auth.jwtAccessSecret,
      });
    } catch {
      throw new InvalidCredentialsError('Invalid or expired access token');
    }
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    try {
      return await this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
        secret: this.config.auth.jwtRefreshSecret,
      });
    } catch {
      throw new InvalidCredentialsError('Invalid or expired refresh token');
    }
  }

  hashRefreshToken(token: string): string {
    return this.hashService.sha256(token);
  }

  getRefreshTokenExpiresAt(now: Date = new Date()): Date {
    return new Date(
      now.getTime() + this.config.auth.refreshTokenTtlSeconds * 1000,
    );
  }
}
