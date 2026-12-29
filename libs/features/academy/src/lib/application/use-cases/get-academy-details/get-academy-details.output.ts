import type { AcademyRole, AcademyStatus } from '../../../domain';

export interface GetAcademyDetailsOutput {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  status: AcademyStatus;
  membership: {
    id: string;
    role: AcademyRole;
  };
  createdAt: Date | null;
  updatedAt: Date | null;
}
