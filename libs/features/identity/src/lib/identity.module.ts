import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { USER_ELIGIBILITY_READER } from '@lms/shared-kernel';
import { CryptoModule } from '@lms/infra-crypto';
import { EmailInfraModule } from '@lms/infra-email';
import { AUTHENTICATION_IDENTITY_REPOSITORY } from './application/ports/authentication-identity.repository';
import { PASSWORD_HASHER } from './application/ports/password-hasher';
import { SESSION_REPOSITORY } from './application/ports/session.repository';
import { TOKEN_SERVICE } from './application/ports/token.service';
import { USER_REPOSITORY } from './application/ports/user.repository';
import { GetCurrentUserUseCase } from './application/use-cases/get-current-user/get-current-user.use-case';
import { LoginSessionUseCase } from './application/use-cases/login-session/login-session.use-case';
import { LoginUserUseCase } from './application/use-cases/login-user/login-user.use-case';
import { LogoutUseCase } from './application/use-cases/logout/logout.use-case';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token/refresh-token.use-case';
import { RegisterUserUseCase } from './application/use-cases/register-user/register-user.use-case';
import { DrizzleAuthenticationIdentityRepository } from './infrastructure/persistence/drizzle/drizzle-authentication-identity.repository';
import { DrizzleSessionRepository } from './infrastructure/persistence/drizzle/drizzle-session.repository';
import { DrizzleUserRepository } from './infrastructure/persistence/drizzle/drizzle-user.repository';
import { IdentityUserEligibilityReader } from './infrastructure/adapters/identity-user-eligibility.reader';
import { JwtTokenService } from './infrastructure/security/jwt-token.service';
import { PasswordHasherAdapter } from './infrastructure/security/password-hasher.adapter';
import { JwtRefreshGuard } from './presentation/guards/jwt-refresh.guard';
import { LocalAuthGuard } from './presentation/guards/local-auth.guard';
import { IdentityController } from './presentation/identity.controller';
import { RefreshCookieService } from './presentation/services/refresh-cookie.service';
import { JwtAccessStrategy } from './presentation/strategies/jwt-access.strategy';
import { JwtRefreshStrategy } from './presentation/strategies/jwt-refresh.strategy';
import { LocalStrategy } from './presentation/strategies/local.strategy';
import { STRATEGY } from './presentation/strategies/strategy-names';

@Module({
  imports: [
    CryptoModule,
    EmailInfraModule,
    PassportModule.register({ defaultStrategy: STRATEGY.JWT }),
    JwtModule.register({}),
  ],
  controllers: [IdentityController],
  providers: [
    RegisterUserUseCase,
    LoginUserUseCase,
    LoginSessionUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    GetCurrentUserUseCase,
    DrizzleUserRepository,
    DrizzleAuthenticationIdentityRepository,
    DrizzleSessionRepository,
    JwtTokenService,
    PasswordHasherAdapter,
    IdentityUserEligibilityReader,
    RefreshCookieService,
    LocalStrategy,
    LocalAuthGuard,
    JwtAccessStrategy,
    JwtRefreshStrategy,
    JwtRefreshGuard,
    {
      provide: USER_REPOSITORY,
      useExisting: DrizzleUserRepository,
    },
    {
      provide: AUTHENTICATION_IDENTITY_REPOSITORY,
      useExisting: DrizzleAuthenticationIdentityRepository,
    },
    {
      provide: SESSION_REPOSITORY,
      useExisting: DrizzleSessionRepository,
    },
    {
      provide: TOKEN_SERVICE,
      useExisting: JwtTokenService,
    },
    {
      provide: PASSWORD_HASHER,
      useExisting: PasswordHasherAdapter,
    },
    {
      provide: USER_ELIGIBILITY_READER,
      useExisting: IdentityUserEligibilityReader,
    },
  ],
  exports: [
    CryptoModule,
    USER_ELIGIBILITY_READER,
    IdentityUserEligibilityReader,
    RegisterUserUseCase,
    LoginUserUseCase,
    LoginSessionUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    GetCurrentUserUseCase,
  ],
})
export class IdentityModule {}
