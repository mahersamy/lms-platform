import { Module } from '@nestjs/common';
import { CryptoModule } from '@lms/infra-crypto';
import { USER_REPOSITORY } from './application/ports/user.repository';
import { RegisterUserUseCase } from './application/use-cases/register-user/register-user.use-case';
import { DrizzleUserRepository } from './infrastructure/persistence/drizzle/drizzle-user.repository';

@Module({
  imports: [CryptoModule],
  controllers: [],
  providers: [
    RegisterUserUseCase,
    DrizzleUserRepository,
    {
      provide: USER_REPOSITORY,
      useExisting: DrizzleUserRepository,
    },
  ],
  exports: [CryptoModule, RegisterUserUseCase],
})
export class IdentityModule {}
