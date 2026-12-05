import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  type PgColumn,
} from 'drizzle-orm/pg-core';
import type { TableWithId } from '@lms/infra-database';
import { usersTable } from './user.schema';

export type SessionRow = {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type NewSessionRow = {
  id?: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
};

export type SessionsTable =
  TableWithId
  & {
    id: PgColumn;
    userId: PgColumn;
    refreshTokenHash: PgColumn;
    expiresAt: PgColumn;
    revokedAt: PgColumn;
    createdAt: PgColumn;
    updatedAt: PgColumn;
    $inferSelect: SessionRow;
    $inferInsert: NewSessionRow;
  };

export const sessionsTable: SessionsTable = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    userId: uuid('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),

    refreshTokenHash: text('refresh_token_hash').notNull(),

    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),

    revokedAt: timestamp('revoked_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('idx_sessions_user_id').on(table.userId),
    index('idx_sessions_expires_at').on(table.expiresAt),
  ],
) as SessionsTable;
