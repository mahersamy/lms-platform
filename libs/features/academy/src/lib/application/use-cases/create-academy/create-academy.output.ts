import type {
  AcademyRole,
  AcademyStatus,
  MembershipStatus,
} from '../../../domain';

export interface CreateAcademyOutput {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  status: AcademyStatus;
  ownerMembership: {
    id: string;
    userId: string;
    role: AcademyRole;
    status: MembershipStatus;
    joinedAt: Date | null;
  };
  createdAt: Date | null;
}
