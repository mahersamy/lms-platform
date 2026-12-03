import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { BaseRepository, TransactionManager } from '@lms/infra-database';
import {
  AuthenticationIdentity,
  type AuthenticationProvider,
} from '../../../domain';
import type { AuthenticationIdentityRepository } from '../../../application/ports/authentication-identity.repository';
import {
  authenticationIdentitiesTable,
  type AuthenticationIdentitiesTable,
  type AuthenticationIdentityRow,
  type NewAuthenticationIdentityRow,
} from './authentication-identities.schema';

@Injectable()
export class DrizzleAuthenticationIdentityRepository
  extends BaseRepository<
    AuthenticationIdentitiesTable,
    AuthenticationIdentity
  >
  implements AuthenticationIdentityRepository {
  protected readonly table: AuthenticationIdentitiesTable =
    authenticationIdentitiesTable;

  constructor(tx: TransactionManager) {
    super(tx);
  }

  async findByProviderSubject(
    provider: AuthenticationProvider,
    providerSubject: string,
  ): Promise<AuthenticationIdentity | null> {
    return this.execute(async () => {
      const [row] = (await this.db
        .select()
        .from(this.table)
        .where(
          and(
            eq(this.table.provider, provider),
            eq(this.table.providerSubject, providerSubject),
          ),
        )
        .limit(1)) as AuthenticationIdentityRow[];

      return row ? this.toDomain(row) : null;
    });
  }

  async findByUserId(userId: string): Promise<AuthenticationIdentity[]> {
    return this.execute(async () => {
      const rows = (await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.userId, userId))) as AuthenticationIdentityRow[];

      return rows.map((row) => this.toDomain(row));
    });
  }

  protected toDomain(row: AuthenticationIdentityRow): AuthenticationIdentity {
    return AuthenticationIdentity.reconstitute({
      id: row.id,
      userId: row.userId,
      provider: row.provider,
      providerSubject: row.providerSubject,
      passwordHash: row.passwordHash,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  protected toPersistence(
    identity: AuthenticationIdentity,
  ): NewAuthenticationIdentityRow {
    return {
      userId: identity.userId,
      provider: identity.provider,
      providerSubject: identity.providerSubject,
      passwordHash: identity.passwordHash,
    };
  }
}
