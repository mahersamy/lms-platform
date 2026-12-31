import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { HttpClientModule } from '@nestjs/http-client';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import Redis from 'ioredis';
import { ConfigModule } from '@lms/infra-config';
import { DatabaseModule } from '@lms/infra-database';
import { HttpModule } from '@lms/infra-http';
import { REDIS_CLIENT, RedisModule } from '@lms/infra-redis';
import { CloudinaryStorageModule } from '@lms/infra-cloudinary-storage';
import { IdentityModule } from '@lms/identity';
import { AcademyModule } from '@lms/academy';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserEligibilityBridgeModule } from './user-eligibility.module';

@Module({
  imports: [
    HttpClientModule.forRoot({ timeout: '10s' }),
    ConfigModule,
    DatabaseModule,
    HttpModule,
    RedisModule,
    CloudinaryStorageModule,
    IdentityModule,
    UserEligibilityBridgeModule,
    AcademyModule,

    // ─── Rate Limiting (Tiered) ──────────────────────────────────────────
    // Multi-tiered rate limiting:
    //  - short:   5 requests per 1 second  (burst attack protection)
    //  - medium: 20 requests per 10 seconds (rapid scraping protection)
    //  - long:   60 requests per 60 seconds (sustained abuse protection)
    // Counters are stored in Redis via @nest-lab/throttler-storage-redis.
    ThrottlerModule.forRootAsync({
      imports: [RedisModule],
      inject: [REDIS_CLIENT],
      useFactory: (redisClient: Redis) => ({
        throttlers: [
          { name: 'short', ttl: 1000, limit: 5 },
          { name: 'medium', ttl: 10000, limit: 20 },
          { name: 'long', ttl: 60000, limit: 60 },
        ],
        storage: new ThrottlerStorageRedisService(redisClient),
      }),
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,

    // Apply ThrottlerGuard globally to all routes.
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
