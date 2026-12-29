/**
 * Jest stub for @nestjs/jwt (v12 is pure ESM — unusable in CommonJS Jest runs).
 */

class JwtService {
  sign() { return ''; }
  async signAsync() { return ''; }
  verify() { return {}; }
  async verifyAsync() { return {}; }
}

class JwtModule {
  static register() {
    return {
      module: JwtModule,
      providers: [JwtService],
      exports: [JwtService],
    };
  }
  static registerAsync() {
    return {
      module: JwtModule,
      providers: [JwtService],
      exports: [JwtService],
    };
  }
}

module.exports = {
  JwtModule,
  JwtService,
};
