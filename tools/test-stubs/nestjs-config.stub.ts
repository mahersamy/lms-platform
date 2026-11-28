/**
 * Jest stub for @nestjs/config (v12 is pure ESM — unusable in CommonJS Jest runs).
 * This stub re-exports only the symbols that our library code transitively uses.
 */

class ConfigModule {
  static forRoot() { return { module: ConfigModule }; }
  static forFeature() { return { module: ConfigModule }; }
}

class ConfigService {
  get() { return undefined; }
  getOrThrow() { throw new Error('ConfigService stub: getOrThrow called in test'); }
}

module.exports = { ConfigModule, ConfigService };
