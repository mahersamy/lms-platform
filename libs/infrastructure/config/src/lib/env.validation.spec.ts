import 'reflect-metadata';
import { NodeEnv, validateEnv } from './env.validation';

describe('validateEnv', () => {
  const validBaseEnv: Record<string, unknown> = {
    NODE_ENV: NodeEnv.Development,
    PORT: 3000,
    POSTGRES_HOST: 'localhost',
    POSTGRES_PORT: 5432,
    POSTGRES_DB: 'lms_db',
    POSTGRES_USER: 'lms_user',
    POSTGRES_PASSWORD: 'change_me_locally',
    REDIS_HOST: 'localhost',
    REDIS_PORT: 6379,
    REDIS_PASSWORD: 'change_me_locally',
    CRYPTO_ENCRYPTION_KEY: 'MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=', // 32-byte key in base64
    CRYPTO_HMAC_SECRET: 'change_me_locally_hmac_secret_32b!',
    CLOUDINARY_CLOUD_NAME: 'dev-cloud',
    CLOUDINARY_API_KEY: 'dev-api-key',
    CLOUDINARY_API_SECRET: 'change_me_cloudinary_api_secret',
  };

  it('passes in Development environment with local placeholder secrets', () => {
    const env = validateEnv({
      ...validBaseEnv,
      NODE_ENV: NodeEnv.Development,
    });
    expect(env.NODE_ENV).toBe(NodeEnv.Development);
    expect(env.POSTGRES_PASSWORD).toBe('change_me_locally');
    expect(env.REDIS_PASSWORD).toBe('change_me_locally');
    expect(env.CRYPTO_ENCRYPTION_KEY).toBe('MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=');
    expect(env.CRYPTO_HMAC_SECRET).toBe('change_me_locally_hmac_secret_32b!');
  });

  it('passes in Test environment with local placeholder secrets', () => {
    const env = validateEnv({
      ...validBaseEnv,
      NODE_ENV: NodeEnv.Test,
    });
    expect(env.NODE_ENV).toBe(NodeEnv.Test);
    expect(env.POSTGRES_PASSWORD).toBe('change_me_locally');
    expect(env.REDIS_PASSWORD).toBe('change_me_locally');
  });

  it('passes in Production environment with non-placeholder secrets', () => {
    const prodKey = Buffer.from('12345678901234567890123456789012').toString('base64');
    const env = validateEnv({
      ...validBaseEnv,
      NODE_ENV: NodeEnv.Production,
      POSTGRES_PASSWORD: 'real_production_db_secret_123!',
      REDIS_PASSWORD: 'real_production_redis_secret_456!',
      CRYPTO_ENCRYPTION_KEY: prodKey,
      CRYPTO_HMAC_SECRET: 'real_production_hmac_secret_789012!',
      CLOUDINARY_CLOUD_NAME: 'prod-cloud',
      CLOUDINARY_API_KEY: 'prod-api-key-123',
      CLOUDINARY_API_SECRET: 'prod-api-secret-value-789',
    });
    expect(env.NODE_ENV).toBe(NodeEnv.Production);
    expect(env.POSTGRES_PASSWORD).toBe('real_production_db_secret_123!');
    expect(env.REDIS_PASSWORD).toBe('real_production_redis_secret_456!');
    expect(env.CRYPTO_ENCRYPTION_KEY).toBe(prodKey);
    expect(env.CRYPTO_HMAC_SECRET).toBe('real_production_hmac_secret_789012!');
  });

  it('fails when POSTGRES_PASSWORD is missing', () => {
    const raw = { ...validBaseEnv };
    delete raw['POSTGRES_PASSWORD'];

    expect(() => validateEnv(raw)).toThrow(/POSTGRES_PASSWORD/);
  });

  it('fails when REDIS_PASSWORD is missing', () => {
    const raw = { ...validBaseEnv };
    delete raw['REDIS_PASSWORD'];

    expect(() => validateEnv(raw)).toThrow(/REDIS_PASSWORD/);
  });

  it('fails when CRYPTO_ENCRYPTION_KEY is missing', () => {
    const raw = { ...validBaseEnv };
    delete raw['CRYPTO_ENCRYPTION_KEY'];

    expect(() => validateEnv(raw)).toThrow(/CRYPTO_ENCRYPTION_KEY/);
  });

  it('fails when CRYPTO_HMAC_SECRET is missing', () => {
    const raw = { ...validBaseEnv };
    delete raw['CRYPTO_HMAC_SECRET'];

    expect(() => validateEnv(raw)).toThrow(/CRYPTO_HMAC_SECRET/);
  });

  it('fails when POSTGRES_PASSWORD is whitespace-only without exposing secret', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        POSTGRES_PASSWORD: '   \t  \n ',
      }),
    ).toThrow(/POSTGRES_PASSWORD/);
  });

  it('fails when REDIS_PASSWORD is whitespace-only without exposing secret', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        REDIS_PASSWORD: '     ',
      }),
    ).toThrow(/REDIS_PASSWORD/);
  });

  it.each([
    ['POSTGRES_HOST', '   '],
    ['POSTGRES_DB', '\t'],
    ['POSTGRES_USER', '  \n '],
    ['REDIS_HOST', ' '],
    ['CRYPTO_ENCRYPTION_KEY', ' '],
    ['CRYPTO_HMAC_SECRET', '   '],
  ])('fails when required %s is whitespace-only', (property, whitespaceValue) => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        [property]: whitespaceValue,
      }),
    ).toThrow(new RegExp(property));
  });

  it('fails when CRYPTO_ENCRYPTION_KEY does not decode to 32 bytes', () => {
    // 16 bytes encoded in base64
    const shortKey = Buffer.from('1234567890123456').toString('base64');
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        CRYPTO_ENCRYPTION_KEY: shortKey,
      }),
    ).toThrow(/CRYPTO_ENCRYPTION_KEY: must be a valid base64-encoded 32-byte key/);
  });

  it('fails when CRYPTO_HMAC_SECRET is shorter than 16 characters', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        CRYPTO_HMAC_SECRET: 'too-short',
      }),
    ).toThrow(/CRYPTO_HMAC_SECRET: must be at least 16 characters long/);
  });

  it('fails in Production when POSTGRES_PASSWORD is change_me_locally (case-insensitive)', () => {
    const prodKey = Buffer.from('12345678901234567890123456789012').toString('base64');
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        NODE_ENV: NodeEnv.Production,
        POSTGRES_PASSWORD: 'CHANGE_ME_LOCALLY',
        REDIS_PASSWORD: 'secure_redis_password_789',
        CRYPTO_ENCRYPTION_KEY: prodKey,
        CRYPTO_HMAC_SECRET: 'secure_hmac_secret_123456789!',
        CLOUDINARY_CLOUD_NAME: 'prod-cloud',
        CLOUDINARY_API_KEY: 'prod-api-key-123',
        CLOUDINARY_API_SECRET: 'prod-api-secret-value-789',
      }),
    ).toThrow(/POSTGRES_PASSWORD: must not use a placeholder secret in production/);
  });

  it('fails in Production when REDIS_PASSWORD is change_me_locally', () => {
    const prodKey = Buffer.from('12345678901234567890123456789012').toString('base64');
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        NODE_ENV: NodeEnv.Production,
        POSTGRES_PASSWORD: 'secure_db_password_789',
        REDIS_PASSWORD: 'change_me_locally',
        CRYPTO_ENCRYPTION_KEY: prodKey,
        CRYPTO_HMAC_SECRET: 'secure_hmac_secret_123456789!',
        CLOUDINARY_CLOUD_NAME: 'prod-cloud',
        CLOUDINARY_API_KEY: 'prod-api-key-123',
        CLOUDINARY_API_SECRET: 'prod-api-secret-value-789',
      }),
    ).toThrow(/REDIS_PASSWORD: must not use a placeholder secret in production/);
  });

  it('fails in Production when CRYPTO_ENCRYPTION_KEY is placeholder', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        NODE_ENV: NodeEnv.Production,
        POSTGRES_PASSWORD: 'secure_db_password_789',
        REDIS_PASSWORD: 'secure_redis_password_789',
        CRYPTO_ENCRYPTION_KEY: 'MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=',
        CRYPTO_HMAC_SECRET: 'secure_hmac_secret_123456789!',
        CLOUDINARY_CLOUD_NAME: 'prod-cloud',
        CLOUDINARY_API_KEY: 'prod-api-key-123',
        CLOUDINARY_API_SECRET: 'prod-api-secret-value-789',
      }),
    ).toThrow(/CRYPTO_ENCRYPTION_KEY: must not use a placeholder secret in production/);
  });

  it('fails in Production when CRYPTO_HMAC_SECRET is placeholder', () => {
    const prodKey = Buffer.from('12345678901234567890123456789012').toString('base64');
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        NODE_ENV: NodeEnv.Production,
        POSTGRES_PASSWORD: 'secure_db_password_789',
        REDIS_PASSWORD: 'secure_redis_password_789',
        CRYPTO_ENCRYPTION_KEY: prodKey,
        CRYPTO_HMAC_SECRET: 'change_me_locally_hmac_secret_32b!',
        CLOUDINARY_CLOUD_NAME: 'prod-cloud',
        CLOUDINARY_API_KEY: 'prod-api-key-123',
        CLOUDINARY_API_SECRET: 'prod-api-secret-value-789',
      }),
    ).toThrow(/CRYPTO_HMAC_SECRET: must not use a placeholder secret in production/);
  });

  it('fails in Production when CLOUDINARY_API_SECRET is placeholder', () => {
    const prodKey = Buffer.from('12345678901234567890123456789012').toString('base64');
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        NODE_ENV: NodeEnv.Production,
        POSTGRES_PASSWORD: 'secure_db_password_789',
        REDIS_PASSWORD: 'secure_redis_password_789',
        CRYPTO_ENCRYPTION_KEY: prodKey,
        CRYPTO_HMAC_SECRET: 'secure_hmac_secret_123456789!',
        CLOUDINARY_CLOUD_NAME: 'prod-cloud',
        CLOUDINARY_API_KEY: 'prod-api-key-123',
        CLOUDINARY_API_SECRET: 'change_me_cloudinary_api_secret',
      }),
    ).toThrow(/CLOUDINARY_API_SECRET: must not use a placeholder secret in production/);
  });

  it('fails with invalid NODE_ENV', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        NODE_ENV: 'staging',
      }),
    ).toThrow(/NODE_ENV/);
  });

  it('fails with invalid port such as POSTGRES_PORT=0', () => {
    expect(() =>
      validateEnv({
        ...validBaseEnv,
        POSTGRES_PORT: 0,
      }),
    ).toThrow(/POSTGRES_PORT/);
  });
});
