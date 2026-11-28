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
    readonly hmacSecret: string;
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
      hmacSecret: env.CRYPTO_HMAC_SECRET,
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
  };
}
