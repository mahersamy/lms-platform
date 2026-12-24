import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { BaseRepository, TransactionManager } from '@lms/infra-database';
import { AcademyMembership } from '../../../domain';
import type { AcademyMembershipRepository } from '../../../application/ports/academy-membership.repository';
import {
  academyMembershipsTable,
  type AcademyMembershipRow,
  type AcademyMembershipsTable,
  type NewAcademyMembershipRow,
} from './academy-memberships.schema';

@Injectable()
export class DrizzleAcademyMembershipRepository
  extends BaseRepository<AcademyMembershipsTable, AcademyMembership>
  implements AcademyMembershipRepository
{
  protected readonly table: AcademyMembershipsTable = academyMembershipsTable;

  constructor(tx: TransactionManager) {
    super(tx);
  }

  async findByAcademyAndUser(
    academyId: string,
    userId: string,
  ): Promise<AcademyMembership | null> {
    return this.execute(async () => {
      const [row] = (await this.db
        .select()
        .from(this.table)
        .where(
          and(
            eq(this.table.academyId, academyId),
            eq(this.table.userId, userId),
          ),
        )
        .limit(1)) as AcademyMembershipRow[];

      return row ? this.toDomain(row) : null;
    });
  }

  protected toDomain(row: AcademyMembershipRow): AcademyMembership {
    return AcademyMembership.reconstitute({
      id: row.id,
      academyId: row.academyId,
      userId: row.userId,
      role: row.role,
      status: row.status,
      joinedAt: row.joinedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  protected toPersistence(
    membership: AcademyMembership,
  ): NewAcademyMembershipRow {
    return {
      academyId: membership.academyId,
      userId: membership.userId,
      role: membership.role,
      status: membership.status,
      joinedAt: membership.joinedAt,
    };
  }
}
