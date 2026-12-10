import { AsyncLocalStorage } from 'node:async_hooks';
import { Inject, Injectable } from '@nestjs/common';
import type { TransactionManager as TransactionManagerContract } from '@lms/shared-transaction';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from './database.constants';

export type Database = NodePgDatabase;

@Injectable()
export class TransactionManager implements TransactionManagerContract {
  private readonly storage = new AsyncLocalStorage<Database>();

  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /** The active transaction when inside runInTransaction(), otherwise the shared pool. */
  get current(): Database {
    return this.storage.getStore() ?? this.db;
  }

  /** Throwing rolls back. Nested calls join the outer transaction. */
  runInTransaction<T>(work: () => Promise<T>): Promise<T> {
    if (this.storage.getStore()) return work();
    return this.db.transaction((tx) =>
      this.storage.run(tx as unknown as Database, work),
    );
  }
}