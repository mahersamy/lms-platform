/**
 * Technology-neutral transaction boundary for application use cases.
 *
 * Implementations must run `work` inside a single transaction, committing on
 * success and rolling back on error. Nested calls join the active transaction
 * context rather than opening an independent transaction.
 */
export interface TransactionManager {
  runInTransaction<T>(work: () => Promise<T>): Promise<T>;
}
