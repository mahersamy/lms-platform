import { Inject, Injectable } from '@nestjs/common';
import { AcademyNotFoundError } from '../../errors/academy-not-found.error';
import {
  ACADEMY_REPOSITORY,
  type AcademyRepository,
} from '../../ports/academy.repository';
import type { GetAcademyDetailsInput } from './get-academy-details.input';
import type { GetAcademyDetailsOutput } from './get-academy-details.output';

@Injectable()
export class GetAcademyDetailsUseCase {
  constructor(
    @Inject(ACADEMY_REPOSITORY)
    private readonly academyRepository: AcademyRepository,
  ) {}

  async execute(
    input: GetAcademyDetailsInput,
  ): Promise<GetAcademyDetailsOutput> {
    const academy = await this.academyRepository.findById(
      input.tenant.academyId,
    );
    if (!academy || !academy.id) {
      throw new AcademyNotFoundError();
    }

    return {
      id: academy.id,
      name: academy.name,
      slug: academy.slug.value,
      description: academy.description,
      logo: academy.logo,
      status: academy.status,
      membership: {
        id: input.tenant.membershipId,
        role: input.tenant.role,
      },
      createdAt: academy.createdAt,
      updatedAt: academy.updatedAt,
    };
  }
}
