import { TRANSACTION_MANAGER } from './transaction.tokens';
import type { TransactionManager } from './transaction-manager.contract';

describe('shared-transaction contract', () => {
  it('exports TRANSACTION_MANAGER as a unique symbol', () => {
    expect(typeof TRANSACTION_MANAGER).toBe('symbol');
    expect(TRANSACTION_MANAGER.description).toBe('TRANSACTION_MANAGER');
  });

  it('supports the TransactionManager contract shape', async () => {
    const manager: TransactionManager = {
      runInTransaction: async <T>(work: () => Promise<T>) => work(),
    };

    await expect(manager.runInTransaction(async () => 42)).resolves.toBe(42);
  });
});
