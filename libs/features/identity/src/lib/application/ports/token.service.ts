export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');

export interface AccessTokenPayload {
  sub: string;
  sessionId: string;
  email: string;
}

export interface RefreshTokenPayload {
  sub: string;
  sessionId: string;
  jti: string;
}

export interface IssuedToken {
  token: string;
  expiresAt: Date;
}

export interface TokenService {
  issueAccessToken(payload: AccessTokenPayload): Promise<IssuedToken>;

  issueRefreshToken(
    payload: Omit<RefreshTokenPayload, 'jti'>,
  ): Promise<IssuedToken>;

  verifyAccessToken(token: string): Promise<AccessTokenPayload>;

  verifyRefreshToken(token: string): Promise<RefreshTokenPayload>;

  hashRefreshToken(token: string): string;

  getRefreshTokenExpiresAt(now?: Date): Date;
}
