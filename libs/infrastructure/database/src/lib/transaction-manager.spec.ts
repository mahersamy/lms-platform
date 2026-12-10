import { TransactionManager, type Database } from './transaction-manager';

describe('TransactionManager', () => {
  it('returns the root db when outside a transaction', () => {
    const rootDb = { transaction: jest.fn() } as unknown as Database;
    const manager = new TransactionManager(rootDb);

    expect(manager.current).toBe(rootDb);
  });

  it('exposes the active transaction client via current and joins nested calls', async () => {
    const txDb = { tag: 'tx' } as unknown as Database;
    const transactionMock = jest.fn(
      async (cb: (tx: Database) => Promise<unknown>) => cb(txDb),
    );
    const rootDb = { transaction: transactionMock } as unknown as Database;
    const manager = new TransactionManager(rootDb);

    const result = await manager.runInTransaction(async () => {
      expect(manager.current).toBe(txDb);

      return manager.runInTransaction(async () => {
        expect(manager.current).toBe(txDb);
        return 'ok';
      });
    });

    expect(result).toBe('ok');
    expect(transactionMock).toHaveBeenCalledTimes(1);
    expect(manager.current).toBe(rootDb);
  });

  it('propagates errors thrown inside runInTransaction and restores root db', async () => {
    const txDb = { tag: 'tx' } as unknown as Database;
    const rootDb = {
      transaction: jest.fn(async (cb: (tx: Database) => Promise<unknown>) =>
        cb(txDb),
      ),
    } as unknown as Database;
    const manager = new TransactionManager(rootDb);

    await expect(
      manager.runInTransaction(async () => {
        expect(manager.current).toBe(txDb);
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');

    expect(manager.current).toBe(rootDb);
  });
});
