import { Module } from '@nestjs/common';
import { CryptoModule } from '@lms/infra-crypto';
import { AUTHENTICATION_IDENTITY_REPOSITORY } from './application/ports/authentication-identity.repository';
import { USER_REPOSITORY } from './application/ports/user.repository';
import { LoginUserUseCase } from './application/use-cases/login-user/login-user.use-case';
import { RegisterUserUseCase } from './application/use-cases/register-user/register-user.use-case';
import { DrizzleAuthenticationIdentityRepository } from './infrastructure/persistence/drizzle/drizzle-authentication-identity.repository';
import { DrizzleUserRepository } from './infrastructure/persistence/drizzle/drizzle-user.repository';

@Module({
  imports: [CryptoModule],
  controllers: [],
  providers: [
    RegisterUserUseCase,
    LoginUserUseCase,
    DrizzleUserRepository,
    DrizzleAuthenticationIdentityRepository,
    {
      provide: USER_REPOSITORY,
      useExisting: DrizzleUserRepository,
    },
    {
      provide: AUTHENTICATION_IDENTITY_REPOSITORY,
      useExisting: DrizzleAuthenticationIdentityRepository,
    },
  ],
  exports: [CryptoModule, RegisterUserUseCase, LoginUserUseCase],
})
export class IdentityModule {}
