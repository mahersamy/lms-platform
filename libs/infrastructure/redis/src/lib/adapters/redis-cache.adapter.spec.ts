import { RedisCacheAdapter } from './redis-cache.adapter';
import type Redis from 'ioredis';

describe('RedisCacheAdapter', () => {
  let adapter: RedisCacheAdapter;
  let mockRedis: Partial<Record<keyof Redis, jest.Mock>>;

  beforeEach(() => {
    mockRedis = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };
    adapter = new RedisCacheAdapter(mockRedis as unknown as Redis);
  });

  describe('get', () => {
    it('returns null when key does not exist', async () => {
      (mockRedis.get as jest.Mock).mockResolvedValue(null);

      const result = await adapter.get('nonexistent');

      expect(result).toBeNull();
      expect(mockRedis.get).toHaveBeenCalledWith('nonexistent');
    });

    it('returns parsed JSON when key exists', async () => {
      const data = { id: 1, name: 'LearnHub' };
      (mockRedis.get as jest.Mock).mockResolvedValue(JSON.stringify(data));

      const result = await adapter.get('course:1');

      expect(result).toEqual(data);
      expect(mockRedis.get).toHaveBeenCalledWith('course:1');
    });
  });

  describe('set', () => {
    it('sets serialized value without TTL', async () => {
      (mockRedis.set as jest.Mock).mockResolvedValue('OK');
      const data = { role: 'admin' };

      await adapter.set('user:42', data);

      expect(mockRedis.set).toHaveBeenCalledWith('user:42', JSON.stringify(data));
    });

    it('sets serialized value with TTL in seconds', async () => {
      (mockRedis.set as jest.Mock).mockResolvedValue('OK');
      const data = { token: 'xyz' };

      await adapter.set('session:1', data, 3600);

      expect(mockRedis.set).toHaveBeenCalledWith(
        'session:1',
        JSON.stringify(data),
        'EX',
        3600,
      );
    });
  });

  describe('delete', () => {
    it('deletes key in redis', async () => {
      (mockRedis.del as jest.Mock).mockResolvedValue(1);

      await adapter.delete('session:1');

      expect(mockRedis.del).toHaveBeenCalledWith('session:1');
    });
  });
});
