import { eq } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import type { Repository } from '@lms/shared-kernel';
import { Database, TransactionManager } from './transaction-manager';
import { mapDbError } from './errors/database-error.mapper';

export type TableWithId = PgTable & {
  id: PgColumn;
  $inferSelect: Record<string, unknown>;
  $inferInsert: Record<string, unknown>;
};

export interface EntityWithNullableId {
  readonly id: string | null;
}

export abstract class BaseRepository<
  TTable extends TableWithId,
  TEntity extends EntityWithNullableId,
> implements Repository<TEntity>
{
  protected abstract readonly table: TTable;

  constructor(protected readonly tx: TransactionManager) {}

  protected get db(): Database {
    return this.tx.current;
  }

  protected abstract toDomain(row: TTable['$inferSelect']): TEntity;
  protected abstract toPersistence(entity: TEntity): TTable['$inferInsert'];

  protected async execute<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      mapDbError(error);
    }
  }

  async findById(id: string): Promise<TEntity | null> {
    return await this.execute<TEntity | null>(async () => {
      const rows = await this.db
        .select()
        .from(this.table as PgTable)
        .where(eq(this.table.id, id))
        .limit(1);
      return rows[0] ? this.toDomain(rows[0] as TTable['$inferSelect']) : null;
    });
  }

  async save(entity: TEntity): Promise<TEntity> {
    const rawValues = this.toPersistence(entity);

    if (entity.id === null) {
      const insertValues = this.stripDatabaseManagedFields(rawValues, true);

      const rows = await this.execute(async () => {
        return (await this.db
          .insert(this.table)
          .values(insertValues as TTable['$inferInsert'])
          .returning()) as TTable['$inferSelect'][];
      });

      if (!rows[0]) {
        throw new Error('Failed to persist new entity: no row returned');
      }

      return this.toDomain(rows[0]);
    }

    const updateValues = this.stripDatabaseManagedFields(rawValues, false);

    const rows = await this.execute(async () => {
      return (await this.db
        .update(this.table)
        .set(updateValues as Partial<TTable['$inferInsert']>)
        .where(eq(this.table.id, entity.id as string))
        .returning()) as TTable['$inferSelect'][];
    });

    if (!rows[0]) {
      throw new Error(
        `Failed to update entity with id "${entity.id}": no row returned`,
      );
    }

    return this.toDomain(rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.execute(() =>
      this.db.delete(this.table).where(eq(this.table.id, id)),
    );
  }

  private stripDatabaseManagedFields(
    values: TTable['$inferInsert'],
    isInsert: boolean,
  ): Record<string, unknown> {
    const copy: Record<string, unknown> = { ...values };

    // Omit null/undefined id and timestamps on insert so PostgreSQL defaults apply,
    // and never overwrite immutable id/createdAt on update.
    if (isInsert) {
      if (copy['id'] == null) {
        delete copy['id'];
      }
      if (copy['createdAt'] == null) {
        delete copy['createdAt'];
      }
      if (copy['updatedAt'] == null) {
        delete copy['updatedAt'];
      }
    } else {
      delete copy['id'];
      delete copy['createdAt'];
    }

    return copy;
  }
}
