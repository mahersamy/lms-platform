import { Inject, Injectable } from '@nestjs/common';
import {
  ConflictError,
  USER_ELIGIBILITY_READER,
  type UserEligibilityReader,
} from '@lms/shared-kernel';
import {
  TRANSACTION_MANAGER,
  type TransactionManager,
} from '@lms/shared-transaction';
import { Academy, AcademyMembership, AcademySlug } from '../../../domain';
import { AcademySlugAlreadyInUseError } from '../../errors/academy-slug-already-in-use.error';
import { IneligibleAcademyCreatorError } from '../../errors/ineligible-academy-creator.error';
import {
  ACADEMY_MEMBERSHIP_REPOSITORY,
  type AcademyMembershipRepository,
} from '../../ports/academy-membership.repository';
import {
  ACADEMY_REPOSITORY,
  type AcademyRepository,
} from '../../ports/academy.repository';
import type { CreateAcademyInput } from './create-academy.input';
import type { CreateAcademyOutput } from './create-academy.output';

@Injectable()
export class CreateAcademyUseCase {
  constructor(
    @Inject(ACADEMY_REPOSITORY)
    private readonly academyRepository: AcademyRepository,
    @Inject(ACADEMY_MEMBERSHIP_REPOSITORY)
    private readonly membershipRepository: AcademyMembershipRepository,
    @Inject(USER_ELIGIBILITY_READER)
    private readonly userEligibilityReader: UserEligibilityReader,
    @Inject(TRANSACTION_MANAGER)
    private readonly transactionManager: TransactionManager,
  ) {}

  async execute(input: CreateAcademyInput): Promise<CreateAcademyOutput> {
    const slug = AcademySlug.create(input.slug);

    const eligibility = await this.userEligibilityReader.checkEligibility(
      input.userId,
    );
    if (!eligibility?.canCreateAcademy) {
      throw new IneligibleAcademyCreatorError();
    }

    const existingAcademy = await this.academyRepository.findBySlug(slug);
    if (existingAcademy) {
      throw new AcademySlugAlreadyInUseError(slug.value);
    }

    const academy = Academy.create({
      name: input.name,
      slug,
      description: input.description,
      logo: input.logo,
    });

    try {
      return await this.transactionManager.runInTransaction(async () => {
        const persistedAcademy = await this.academyRepository.save(academy);
        if (!persistedAcademy.id) {
          throw new Error('Failed to persist academy: missing generated id');
        }

        const ownerMembership = AcademyMembership.createOwner({
          academyId: persistedAcademy.id,
          userId: input.userId,
        });

        const persistedMembership =
          await this.membershipRepository.save(ownerMembership);
        if (!persistedMembership.id) {
          throw new Error(
            'Failed to persist owner membership: missing generated id',
          );
        }

        return {
          id: persistedAcademy.id,
          name: persistedAcademy.name,
          slug: persistedAcademy.slug.value,
          description: persistedAcademy.description,
          logo: persistedAcademy.logo,
          status: persistedAcademy.status,
          ownerMembership: {
            id: persistedMembership.id,
            userId: persistedMembership.userId,
            role: persistedMembership.role,
            status: persistedMembership.status,
            joinedAt: persistedMembership.joinedAt,
          },
          createdAt: persistedAcademy.createdAt,
        };
      });
    } catch (error) {
      if (error instanceof ConflictError) {
        throw new AcademySlugAlreadyInUseError(slug.value);
      }
      throw error;
    }
  }
}
