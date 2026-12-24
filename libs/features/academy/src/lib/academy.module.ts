import { Module } from '@nestjs/common';
import { ACADEMY_MEMBERSHIP_REPOSITORY } from './application/ports/academy-membership.repository';
import { ACADEMY_REPOSITORY } from './application/ports/academy.repository';
import { CreateAcademyUseCase } from './application/use-cases/create-academy/create-academy.use-case';
import { DrizzleAcademyMembershipRepository } from './infrastructure/persistence/drizzle/drizzle-academy-membership.repository';
import { DrizzleAcademyRepository } from './infrastructure/persistence/drizzle/drizzle-academy.repository';
import { AcademyController } from './presentation/academy.controller';

@Module({
  controllers: [AcademyController],
  providers: [
    CreateAcademyUseCase,
    DrizzleAcademyRepository,
    DrizzleAcademyMembershipRepository,
    {
      provide: ACADEMY_REPOSITORY,
      useExisting: DrizzleAcademyRepository,
    },
    {
      provide: ACADEMY_MEMBERSHIP_REPOSITORY,
      useExisting: DrizzleAcademyMembershipRepository,
    },
  ],
  exports: [CreateAcademyUseCase],
})
export class AcademyModule {}
