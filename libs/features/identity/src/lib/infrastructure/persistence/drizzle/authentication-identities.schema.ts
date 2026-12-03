import { sql } from 'drizzle-orm';
import {
  check,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
  type PgColumn,
} from 'drizzle-orm/pg-core';
import type { TableWithId } from '@lms/infra-database';
import type { AuthenticationProvider } from '../../../domain';
import { usersTable } from './user.schema';

export type AuthenticationIdentityRow = {
  id: string;
  userId: string;
  provider: AuthenticationProvider;
  providerSubject: string;
  passwordHash: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type NewAuthenticationIdentityRow = {
  id?: string;
  userId: string;
  provider: AuthenticationProvider;
  providerSubject: string;
  passwordHash: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};

export type AuthenticationIdentitiesTable =
  TableWithId & {
  id: PgColumn;
  userId: PgColumn;
  provider: PgColumn;
  providerSubject: PgColumn;
  passwordHash: PgColumn;
  createdAt: PgColumn;
  updatedAt: PgColumn;
  $inferSelect: AuthenticationIdentityRow;
  $inferInsert: NewAuthenticationIdentityRow;
};

export const authenticationIdentitiesTable: AuthenticationIdentitiesTable =
  pgTable(
    'authentication_identities',
    {
      id: uuid('id').primaryKey().defaultRandom(),

      userId: uuid('user_id')
        .notNull()
        .references(() => usersTable.id, { onDelete: 'cascade' }),

      provider: varchar('provider', { length: 50 })
        .$type<AuthenticationProvider>()
        .notNull(),

      providerSubject: varchar('provider_subject', { length: 255 }).notNull(),

      passwordHash: text('password_hash'),

      createdAt: timestamp('created_at', { withTimezone: true })
        .notNull()
        .defaultNow(),

      updatedAt: timestamp('updated_at', { withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    },
    (table) => [
      unique('uq_auth_identities_provider_subject').on(
        table.provider,
        table.providerSubject,
      ),
      index('idx_auth_identities_user_id').on(table.userId),
      check(
        'chk_auth_identities_provider_password_hash',
        sql`(${table.provider} = 'EMAIL_PASSWORD' AND ${table.passwordHash} IS NOT NULL) OR (${table.provider} <> 'EMAIL_PASSWORD' AND ${table.passwordHash} IS NULL)`,
      ),
    ],
  )  as AuthenticationIdentitiesTable;
