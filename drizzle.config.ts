import type { Config } from 'drizzle-kit';

const hasPgEnv =
  Boolean(process.env.POSTGRES_HOST) &&
  Boolean(process.env.POSTGRES_USER) &&
  Boolean(process.env.POSTGRES_DB);

const url = hasPgEnv
  ? `postgresql://${encodeURIComponent(process.env.POSTGRES_USER ?? '')}:${encodeURIComponent(process.env.POSTGRES_PASSWORD ?? '')}@${process.env.POSTGRES_HOST}:${process.env.POSTGRES_PORT ?? '5432'}/${process.env.POSTGRES_DB}`
  : (process.env.DATABASE_URL as string);

export default {
  dialect: 'postgresql',
  // Each feature owns its schema files inside its own infrastructure/ folder.
  // This glob collects all of them without coupling drizzle to any one feature.
  schema: './libs/features/**/*.schema.ts',
  out: './tools/database/migrations',
  dbCredentials: {
    url,
  },
} satisfies Config;
