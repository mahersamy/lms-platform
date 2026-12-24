import type { Repository } from '@lms/shared-kernel';
import type { Academy, AcademySlug } from '../../domain';

export const ACADEMY_REPOSITORY = Symbol('ACADEMY_REPOSITORY');

export interface AcademyRepository extends Repository<Academy> {
  findBySlug(slug: AcademySlug): Promise<Academy | null>;
}
