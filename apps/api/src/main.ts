import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app/app.module';
import { createSwaggerConfig } from './app/config/swagger.config';
import type { AppConfig } from '@lms/infra-config';
import { APP_CONFIG } from '@lms/infra-config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ─── Security: Helmet HTTP headers ────────────────────────────────────
  // Apply early, before any request is processed.
  app.use(helmet());
  app.use(cookieParser());

  // ─── App config (single source of truth) ─────────────────────────────
  const config = app.get<AppConfig>(APP_CONFIG);

  // ─── CORS ─────────────────────────────────────────────────────────────
  // Explicit allowlist — no wildcard with credentials.
  app.enableCors({
    origin: config.cors.origins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
  });

  // ─── Global prefix & versioning ───────────────────────────────────────
  const { globalPrefix } = config.app;
  app.setGlobalPrefix(globalPrefix);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // ─── Global validation ────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // ─── Swagger / OpenAPI (non-production only) ──────────────────────────
  if (!config.app.isProduction) {
    const swaggerConfig = createSwaggerConfig(config.auth.refreshCookie.name);
    const documentFactory = () =>
      SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('docs', app, documentFactory);
  }

  // ─── Graceful shutdown ────────────────────────────────────────────────
  app.enableShutdownHooks();

  const { port } = config.app;
  await app.listen(port);

  // Signal Nx that the server is ready
  if (process.env['NX_READY_SIGNAL_SOCKET']) {
    try {
      const load = new Function('s', 'return import(s)') as (s: string) => Promise<{ emitReadySignal(server: unknown): boolean }>;
      (await load('@nx/js/ready-signal')).emitReadySignal(app.getHttpServer());
    } catch {
      // @nx/js isn't installed
    }
  }

  Logger.log(`🚀 Application is running on: http://localhost:${port}/${globalPrefix}/v1`);
  if (!config.app.isProduction) {
    Logger.log(`📚 Swagger UI is available on: http://localhost:${port}/docs`);
  }
}

bootstrap();
