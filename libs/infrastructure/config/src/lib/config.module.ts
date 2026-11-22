import { Global, Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { APP_CONFIG } from './config.constants';
import { buildConfig } from './app-config';
import { validateEnv } from './env.validation';

// validateEnv is called once here to produce the validated+typed Env object.
// NestConfigModule also calls validateEnv via its `validate` option to enforce
// fail-fast behavior during application startup. The two calls are intentionally
// separated: NestConfigModule owns the startup gate; the APP_CONFIG factory
// uses it to construct the typed, immutable config object used by all providers.
// Because EnvironmentVariables uses class-transformer for coercion, the second
// call is necessary to get the correctly-typed Env (not raw process.env strings).

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      // First file wins; real environment variables (Docker, CI) always win over files.
      envFilePath: ['.env'],
      validate: validateEnv, // fail fast, before anything else boots
      cache: true,
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: () => Object.freeze(buildConfig(validateEnv(process.env))),
    },
  ],
  exports: [APP_CONFIG],
})
export class ConfigModule { }
