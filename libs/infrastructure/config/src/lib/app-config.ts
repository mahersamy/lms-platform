import type { Env } from './env.validation';

export interface AppConfig {
  readonly app: {
    readonly env: Env['NODE_ENV'];
    readonly isProduction: boolean;
    readonly port: number;
    readonly globalPrefix: string;
  };
  readonly cors: {
    readonly origins: string[];
  };
  readonly database: { readonly url: string };
  readonly redis: {
    readonly host: string;
    readonly port: number;
    readonly password: string;
    readonly url: string;
  };
  readonly crypto: {
    readonly encryptionKey: Buffer;
  };
  readonly storage: {
    readonly cloudName: string;
    readonly apiKey: string;
    readonly apiSecret: string;
  };
  readonly cloudinary: {
    readonly cloudName: string;
    readonly apiKey: string;
    readonly apiSecret: string;
  };
  readonly auth: {
    readonly jwtAccessSecret: string;
    readonly jwtRefreshSecret: string;
    readonly accessTokenTtlSeconds: number;
    readonly refreshTokenTtlSeconds: number;
    readonly refreshCookie: {
      readonly name: string;
      readonly domain?: string;
      readonly path: string;
      readonly sameSite: 'lax' | 'strict' | 'none';
      readonly secure: boolean;
      readonly httpOnly: true;
    };
  };
  readonly email: {
    readonly provider: 'resend' | 'gmail';
    readonly from: string;
    readonly apiKey?: string;
    readonly gmailUser?: string;
    readonly gmailAppPassword?: string;
  };
}

export function buildConfig(env: Env): AppConfig {
  const enc = encodeURIComponent;
  const corsOrigins = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : ['http://localhost:4200'];

  return {
    app: {
      env: env.NODE_ENV,
      isProduction: env.NODE_ENV === 'production',
      port: env.PORT,
      globalPrefix: 'api',
    },
    cors: {
      origins: corsOrigins,
    },
    database: {
      url: `postgresql://${enc(env.POSTGRES_USER)}:${enc(env.POSTGRES_PASSWORD)}@${env.POSTGRES_HOST}:${env.POSTGRES_PORT}/${env.POSTGRES_DB}`,
    },
    redis: {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD,
      url: `redis://:${enc(env.REDIS_PASSWORD)}@${env.REDIS_HOST}:${env.REDIS_PORT}`,
    },
    crypto: {
      encryptionKey: Buffer.from(env.CRYPTO_ENCRYPTION_KEY, 'base64'),
    },
    storage: {
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
    },
    cloudinary: {
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
    },
    auth: {
      jwtAccessSecret: env.JWT_ACCESS_SECRET,
      jwtRefreshSecret: env.JWT_REFRESH_SECRET,
      accessTokenTtlSeconds: env.JWT_ACCESS_EXPIRES_IN_SECONDS,
      refreshTokenTtlSeconds: env.JWT_REFRESH_EXPIRES_IN_SECONDS,
      refreshCookie: {
        name: env.AUTH_REFRESH_COOKIE_NAME,
        domain: env.AUTH_COOKIE_DOMAIN?.trim() || undefined,
        path: env.AUTH_COOKIE_PATH,
        sameSite: env.AUTH_COOKIE_SAME_SITE,
        secure:
          env.AUTH_COOKIE_SAME_SITE === 'none'
            ? true
            : env.AUTH_COOKIE_SECURE !== undefined
              ? env.AUTH_COOKIE_SECURE === 'true'
              : env.NODE_ENV === 'production',
        httpOnly: true,
      },
    },
    email: {
      provider: env.EMAIL_PROVIDER,
      from: env.EMAIL_FROM.trim(),
      apiKey: env.EMAIL_PROVIDER_API_KEY?.trim() || undefined,
      gmailUser: env.GMAIL_USER?.trim() || undefined,
      gmailAppPassword: env.GMAIL_APP_PASSWORD?.trim() || undefined,
    },
  };
}
