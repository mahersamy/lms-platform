import {
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  type PgColumn,
} from 'drizzle-orm/pg-core';

import type { TableWithId } from '@lms/infra-database';
import type { UserStatus } from '../../../domain';

export type UserRow = {
  id: string;
  email: string;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  suspensionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type NewUserRow = {
  id?: string;
  email: string;
  status: UserStatus;
  emailVerifiedAt?: Date | null;
  suspensionReason?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};

export type UsersTable = TableWithId & {
  id: PgColumn;
  email: PgColumn;
  status: PgColumn;
  emailVerifiedAt: PgColumn;
  suspensionReason: PgColumn;
  createdAt: PgColumn;
  updatedAt: PgColumn;
  $inferSelect: UserRow;
  $inferInsert: NewUserRow;
};

export const usersTable: UsersTable = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),

  email: varchar('email', { length: 255 })
    .notNull()
    .unique(),

  status: varchar('status', { length: 50 })
    .$type<UserStatus>()
    .notNull(),

  emailVerifiedAt: timestamp('email_verified_at', {
    withTimezone: true,
  }),

  suspensionReason: text('suspension_reason'),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).notNull().defaultNow(),

  updatedAt: timestamp('updated_at', {
    withTimezone: true,
  }).notNull().defaultNow().$onUpdate(() => new Date()),
}) as unknown as UsersTable;
