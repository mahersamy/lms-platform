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

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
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
   * Dedicated HMAC-SHA256 secret.
   */
  @IsString()
  @IsNotEmpty()
  @MinLength(16, { message: 'CRYPTO_HMAC_SECRET: must be at least 16 characters long' })
  @Matches(/\S/)
  CRYPTO_HMAC_SECRET!: string;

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
}

export type Env = EnvironmentVariables;

const PLACEHOLDER_SECRETS = new Set([
  'change_me_locally',
  'change_me_locally_hmac_secret_32b!',
  'change_me_cloudinary_api_secret',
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

  if (
    PLACEHOLDER_SECRETS.has(env.CRYPTO_HMAC_SECRET.toLowerCase()) ||
    env.CRYPTO_HMAC_SECRET === 'change_me_locally_hmac_secret_32b!'
  ) {
    errors.push('  - CRYPTO_HMAC_SECRET: must not use a placeholder secret in production');
  }

  if (PLACEHOLDER_SECRETS.has(env.CLOUDINARY_API_SECRET.toLowerCase())) {
    errors.push('  - CLOUDINARY_API_SECRET: must not use a placeholder secret in production');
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
  validateProductionSecrets(env);

  return env;
}
