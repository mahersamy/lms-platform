import { sql } from 'drizzle-orm';
import {
  check,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
  type PgColumn,
} from 'drizzle-orm/pg-core';
import type { TableWithId } from '@lms/infra-database';
import type { AcademyStatus } from '../../../domain';

export type AcademyRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  status: AcademyStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type NewAcademyRow = {
  id?: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  status: AcademyStatus;
  createdAt?: Date;
  updatedAt?: Date;
};

export type AcademiesTable = TableWithId & {
  id: PgColumn;
  name: PgColumn;
  slug: PgColumn;
  description: PgColumn;
  logo: PgColumn;
  status: PgColumn;
  createdAt: PgColumn;
  updatedAt: PgColumn;
  $inferSelect: AcademyRow;
  $inferInsert: NewAcademyRow;
};

export const academiesTable: AcademiesTable = pgTable(
  'academies',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    name: varchar('name', { length: 120 }).notNull(),

    slug: varchar('slug', { length: 63 }).notNull().unique(),

    description: text('description'),

    logo: text('logo'),

    status: varchar('status', { length: 50 }).$type<AcademyStatus>().notNull(),

    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check(
      'chk_academies_status',
      sql`${table.status} IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'ARCHIVED')`,
    ),
  ],
) as AcademiesTable;
