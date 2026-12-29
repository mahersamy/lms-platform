/**
 * Jest stub for @nestjs/passport (v12 is pure ESM — unusable in CommonJS Jest runs).
 */

class PassportModule {
  static register() {
    return { module: PassportModule };
  }
}

function AuthGuard() {
  class Guard {
    canActivate() {
      return true;
    }
  }
  return Guard;
}

function PassportStrategy() {
  return class BaseStrategy {};
}

module.exports = {
  PassportModule,
  AuthGuard,
  PassportStrategy,
};
