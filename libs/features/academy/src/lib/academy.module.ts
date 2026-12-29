import { Module } from '@nestjs/common';
import { ACADEMY_MEMBERSHIP_REPOSITORY } from './application/ports/academy-membership.repository';
import { ACADEMY_TENANT_RESOLVER } from './application/ports/academy-tenant-resolver.port';
import { ACADEMY_REPOSITORY } from './application/ports/academy.repository';
import { ResolveAcademyTenantService } from './application/tenant/resolve-academy-tenant.service';
import { CreateAcademyUseCase } from './application/use-cases/create-academy/create-academy.use-case';
import { GetAcademyDetailsUseCase } from './application/use-cases/get-academy-details/get-academy-details.use-case';
import { DrizzleAcademyMembershipRepository } from './infrastructure/persistence/drizzle/drizzle-academy-membership.repository';
import { DrizzleAcademyRepository } from './infrastructure/persistence/drizzle/drizzle-academy.repository';
import { AcademyController } from './presentation/academy.controller';
import { AcademyPermissionGuard } from './presentation/guards/academy-permission.guard';
import { AcademyTenantGuard } from './presentation/guards/academy-tenant.guard';

@Module({
  controllers: [AcademyController],
  providers: [
    CreateAcademyUseCase,
    GetAcademyDetailsUseCase,
    ResolveAcademyTenantService,
    DrizzleAcademyRepository,
    DrizzleAcademyMembershipRepository,
    AcademyTenantGuard,
    AcademyPermissionGuard,
    {
      provide: ACADEMY_REPOSITORY,
      useExisting: DrizzleAcademyRepository,
    },
    {
      provide: ACADEMY_MEMBERSHIP_REPOSITORY,
      useExisting: DrizzleAcademyMembershipRepository,
    },
    {
      provide: ACADEMY_TENANT_RESOLVER,
      useExisting: ResolveAcademyTenantService,
    },
  ],
  exports: [
    CreateAcademyUseCase,
    GetAcademyDetailsUseCase,
    ACADEMY_TENANT_RESOLVER,
    AcademyTenantGuard,
    AcademyPermissionGuard,
  ],
})
export class AcademyModule {}
