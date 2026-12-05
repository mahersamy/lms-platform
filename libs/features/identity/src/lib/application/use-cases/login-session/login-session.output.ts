import type { LoginUserOutput } from '../login-user/login-user.output';

export interface LoginSessionOutput {
  accessToken: string;
  accessTokenExpiresAt: Date;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
  sessionId: string;
  user: LoginUserOutput;
}
