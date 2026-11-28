import {
  Global,
  Inject,
  Logger,
  Module,
  OnApplicationShutdown,
} from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigModule } from '@lms/infra-config';
import { CACHE_STORE } from '@lms/shared-cache';

import { redisProvider } from './redis.provider';
import { REDIS_CLIENT } from './redis.constants';
import { RedisCacheAdapter } from './adapters/redis-cache.adapter';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    redisProvider,
    RedisCacheAdapter,
    {
      provide: CACHE_STORE,
      useClass: RedisCacheAdapter,
    },
  ],
  exports: [REDIS_CLIENT, CACHE_STORE, RedisCacheAdapter],
})
export class RedisModule implements OnApplicationShutdown {
  private readonly logger = new Logger(RedisModule.name);

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async onApplicationShutdown() {
    try {
      await this.redis.quit();
      this.logger.log('Redis connection closed');
    } catch {
      this.redis.disconnect();
      this.logger.warn('Redis connection forcefully disconnected');
    }
  }
}
