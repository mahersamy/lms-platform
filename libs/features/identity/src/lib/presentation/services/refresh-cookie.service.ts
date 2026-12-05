import { Inject, Injectable } from '@nestjs/common';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';

interface RefreshCookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax' | 'strict' | 'none';
  path: string;
  domain?: string;
  expires?: Date;
}

export interface CookieResponse {
  cookie(name: string, val: string, options: RefreshCookieOptions): unknown;
  clearCookie(name: string, options: RefreshCookieOptions): unknown;
}

@Injectable()
export class RefreshCookieService {
  private readonly name: string;
  private readonly options: RefreshCookieOptions;

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    const c = config.auth.refreshCookie;
    this.name = c.name;
    this.options = {
      httpOnly: c.httpOnly,
      secure: c.secure,
      sameSite: c.sameSite,
      path: c.path,
      ...(c.domain ? { domain: c.domain } : {}),
    };
  }

  setToken(res: CookieResponse, token: string, expires: Date): void {
    res.cookie(this.name, token, { ...this.options, expires });
  }

  clearToken(res: CookieResponse): void {
    res.clearCookie(this.name, this.options);
  }
}
