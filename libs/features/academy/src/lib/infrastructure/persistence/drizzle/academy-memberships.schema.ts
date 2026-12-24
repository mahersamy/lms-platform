import { sql } from 'drizzle-orm';
import {
  check,
  index,
  pgTable,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
  type PgColumn,
} from 'drizzle-orm/pg-core';
import type { TableWithId } from '@lms/infra-database';
import type { AcademyRole, MembershipStatus } from '../../../domain';
import { academiesTable } from './academies.schema';

export type AcademyMembershipRow = {
  id: string;
  academyId: string;
  userId: string;
  role: AcademyRole;
  status: MembershipStatus;
  joinedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type NewAcademyMembershipRow = {
  id?: string;
  academyId: string;
  userId: string;
  role: AcademyRole;
  status: MembershipStatus;
  joinedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
};

export type AcademyMembershipsTable = TableWithId & {
  id: PgColumn;
  academyId: PgColumn;
  userId: PgColumn;
  role: PgColumn;
  status: PgColumn;
  joinedAt: PgColumn;
  createdAt: PgColumn;
  updatedAt: PgColumn;
  $inferSelect: AcademyMembershipRow;
  $inferInsert: NewAcademyMembershipRow;
};

export const academyMembershipsTable: AcademyMembershipsTable = pgTable(
  'academy_memberships',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    academyId: uuid('academy_id')
      .notNull()
      .references(() => academiesTable.id, { onDelete: 'cascade' }),

    // Cross-feature reference to global users.id (ID only per ADR 0002).
    userId: uuid('user_id').notNull(),

    role: varchar('role', { length: 50 }).$type<AcademyRole>().notNull(),

    status: varchar('status', { length: 50 }).$type<MembershipStatus>().notNull(),

    joinedAt: timestamp('joined_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    unique('uq_academy_memberships_academy_user').on(
      table.academyId,
      table.userId,
    ),
    index('idx_academy_memberships_user_status').on(table.userId, table.status),
    index('idx_academy_memberships_academy_status').on(
      table.academyId,
      table.status,
    ),
    uniqueIndex('academy_one_active_owner')
      .on(table.academyId)
      .where(sql`${table.role} = 'OWNER' AND ${table.status} = 'ACTIVE'`),
    check(
      'chk_academy_memberships_role',
      sql`${table.role} IN ('OWNER', 'ADMIN', 'INSTRUCTOR', 'STUDENT')`,
    ),
    check(
      'chk_academy_memberships_status',
      sql`${table.status} IN ('INVITED', 'ACTIVE', 'SUSPENDED', 'REVOKED')`,
    ),
  ],
) as AcademyMembershipsTable;
