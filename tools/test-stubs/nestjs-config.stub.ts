// Stub for @nestjs/config in Jest tests
// Avoids "SyntaxError: Unexpected token 'export'" caused by @nestjs/config pure-ESM dist.

export class ConfigModule {
  static forRoot(options = {}) {
    return {
      module: ConfigModule,
      providers: [],
      exports: [],
    };
  }

  static forFeature(provider: any) {
    return {
      module: ConfigModule,
      providers: [],
      exports: [],
    };
  }
}

export class ConfigService {
  constructor(private readonly internalConfig: Record<string, any> = {}) {}

  get(key: string) {
    return process.env[key] ?? this.internalConfig[key];
  }
}
