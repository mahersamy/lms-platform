import { plainToInstance, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export enum CookieSameSite {
  Lax = 'lax',
  Strict = 'strict',
  None = 'none',
}

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

export enum EmailProvider {
  Resend = 'resend',
  Gmail = 'gmail',
}

export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  POSTGRES_HOST = 'localhost';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  POSTGRES_PORT = 5432;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  POSTGRES_DB!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  POSTGRES_USER!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  POSTGRES_PASSWORD!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  REDIS_HOST = 'localhost';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  REDIS_PORT = 6379;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  REDIS_PASSWORD!: string;

  /**
   * Base64-encoded 32-byte key for AES-256-GCM.
   */
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  CRYPTO_ENCRYPTION_KEY!: string;


  /**
   * Comma-separated list of allowed CORS origins.
   * Example: http://localhost:4200,https://app.example.com
   */
  @IsOptional()
  @IsString()
  CORS_ORIGINS?: string;

  // ---------------------------------------------------------------------------
  // Storage / Cloudinary
  // ---------------------------------------------------------------------------

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  CLOUDINARY_CLOUD_NAME!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  CLOUDINARY_API_KEY!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  CLOUDINARY_API_SECRET!: string;

  // ---------------------------------------------------------------------------
  // Authentication / JWT & Cookies
  // ---------------------------------------------------------------------------

  @IsString()
  @IsNotEmpty()
  @MinLength(16, { message: 'JWT_ACCESS_SECRET: must be at least 16 characters long' })
  @Matches(/\S/)
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(16, { message: 'JWT_REFRESH_SECRET: must be at least 16 characters long' })
  @Matches(/\S/)
  JWT_REFRESH_SECRET!: string;

  @Type(() => Number)
  @IsInt()
  @Min(60)
  @Max(86400)
  JWT_ACCESS_EXPIRES_IN_SECONDS = 900;

  @Type(() => Number)
  @IsInt()
  @Min(300)
  @Max(2592000)
  JWT_REFRESH_EXPIRES_IN_SECONDS = 604800;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  AUTH_REFRESH_COOKIE_NAME = 'lms_refresh_token';

  @IsOptional()
  @IsString()
  AUTH_COOKIE_DOMAIN?: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  AUTH_COOKIE_PATH = '/api/v1/auth';

  @IsEnum(CookieSameSite)
  AUTH_COOKIE_SAME_SITE: CookieSameSite = CookieSameSite.Lax;

  @IsOptional()
  @IsString()
  AUTH_COOKIE_SECURE?: string;

  // ---------------------------------------------------------------------------
  // Email Delivery (Resend / Gmail)
  // ---------------------------------------------------------------------------

  @IsEnum(EmailProvider)
  EMAIL_PROVIDER: EmailProvider = EmailProvider.Resend;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  EMAIL_FROM = 'LearnHub <no-reply@learnhub.local>';

  @IsOptional()
  @IsString()
  EMAIL_PROVIDER_API_KEY?: string;

  @IsOptional()
  @IsString()
  GMAIL_USER?: string;

  @IsOptional()
  @IsString()
  GMAIL_APP_PASSWORD?: string;
}

export type Env = EnvironmentVariables;

const PLACEHOLDER_SECRETS = new Set([
  'change_me_locally',
  'change_me_cloudinary_api_secret',
  'change_me_locally_jwt_access_secret',
  'change_me_locally_jwt_refresh_secret',
  'change_me_email_provider_api_key',
]);

function validateCryptoSecrets(env: EnvironmentVariables): void {
  const errors: string[] = [];

  const keyBuffer = Buffer.from(env.CRYPTO_ENCRYPTION_KEY, 'base64');
  if (keyBuffer.length !== 32) {
    errors.push(
      '  - CRYPTO_ENCRYPTION_KEY: must be a valid base64-encoded 32-byte key for AES-256',
    );
  }

  if (errors.length > 0) {
    throw new Error(`Invalid environment variables:\n${errors.join('\n')}`);
  }
}

function validateEmailConfig(env: EnvironmentVariables): void {
  const errors: string[] = [];

  if (env.EMAIL_PROVIDER === EmailProvider.Gmail) {
    if (!env.GMAIL_USER?.trim()) {
      errors.push('  - GMAIL_USER: required when EMAIL_PROVIDER is gmail');
    }
    if (!env.GMAIL_APP_PASSWORD?.trim()) {
      errors.push('  - GMAIL_APP_PASSWORD: required when EMAIL_PROVIDER is gmail');
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid environment variables:\n${errors.join('\n')}`);
  }
}

function validateProductionSecrets(env: EnvironmentVariables): void {
  if (env.NODE_ENV !== NodeEnv.Production) {
    return;
  }

  const errors: string[] = [];

  if (PLACEHOLDER_SECRETS.has(env.POSTGRES_PASSWORD.toLowerCase())) {
    errors.push('  - POSTGRES_PASSWORD: must not use a placeholder secret in production');
  }

  if (PLACEHOLDER_SECRETS.has(env.REDIS_PASSWORD.toLowerCase())) {
    errors.push('  - REDIS_PASSWORD: must not use a placeholder secret in production');
  }

  const decodedKey = Buffer.from(env.CRYPTO_ENCRYPTION_KEY, 'base64').toString('utf8');
  if (
    decodedKey === '0123456789abcdef0123456789abcdef' ||
    env.CRYPTO_ENCRYPTION_KEY === 'MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY='
  ) {
    errors.push('  - CRYPTO_ENCRYPTION_KEY: must not use a placeholder secret in production');
  }

  if (PLACEHOLDER_SECRETS.has(env.CLOUDINARY_API_SECRET.toLowerCase())) {
    errors.push('  - CLOUDINARY_API_SECRET: must not use a placeholder secret in production');
  }

  if (PLACEHOLDER_SECRETS.has(env.JWT_ACCESS_SECRET.toLowerCase())) {
    errors.push('  - JWT_ACCESS_SECRET: must not use a placeholder secret in production');
  }

  if (PLACEHOLDER_SECRETS.has(env.JWT_REFRESH_SECRET.toLowerCase())) {
    errors.push('  - JWT_REFRESH_SECRET: must not use a placeholder secret in production');
  }

  if (
    env.EMAIL_PROVIDER === EmailProvider.Resend &&
    (!env.EMAIL_PROVIDER_API_KEY?.trim() ||
      PLACEHOLDER_SECRETS.has(env.EMAIL_PROVIDER_API_KEY.trim().toLowerCase()))
  ) {
    errors.push(
      '  - EMAIL_PROVIDER_API_KEY: must be configured and not use a placeholder secret in production',
    );
  }

  if (
    env.EMAIL_PROVIDER === EmailProvider.Gmail &&
    (!env.GMAIL_APP_PASSWORD?.trim() ||
      PLACEHOLDER_SECRETS.has(env.GMAIL_APP_PASSWORD.trim().toLowerCase()))
  ) {
    errors.push(
      '  - GMAIL_APP_PASSWORD: must be configured and not use a placeholder secret in production',
    );
  }

  if (errors.length > 0) {
    throw new Error(`Invalid environment variables:\n${errors.join('\n')}`);
  }
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const env = plainToInstance(EnvironmentVariables, raw, { exposeDefaultValues: true });
  const errors = validateSync(env, { skipMissingProperties: false });
  if (errors.length > 0) {
    const lines = errors.map(
      (e) => `  - ${e.property}: ${Object.values(e.constraints ?? {}).join('; ')}`,
    );
    throw new Error(`Invalid environment variables:\n${lines.join('\n')}`);
  }

  validateCryptoSecrets(env);
  validateEmailConfig(env);
  validateProductionSecrets(env);

  return env;
}
