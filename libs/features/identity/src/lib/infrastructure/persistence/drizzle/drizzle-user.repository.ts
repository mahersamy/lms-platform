import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import { BaseRepository, TransactionManager } from '@lms/infra-database';

import { Email, User } from '../../../domain';
import type { UserRepository } from '../../../application/ports/user.repository';

import {
  usersTable,
  type NewUserRow,
  type UserRow,
  type UsersTable,
} from './user.schema';

@Injectable()
export class DrizzleUserRepository
  extends BaseRepository<UsersTable, User>
  implements UserRepository
{
  protected readonly table: UsersTable = usersTable;

  constructor(tx: TransactionManager) {
    super(tx);
  }

  async findByEmail(email: Email): Promise<User | null> {
    return this.execute(async () => {
      const [row] = (await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.email, email.value))
        .limit(1)) as UserRow[];

      return row ? this.toDomain(row) : null;
    });
  }

  protected toDomain(row: UserRow): User {
    return User.reconstitute({
      id: row.id,
      email: Email.create(row.email),
      status: row.status,
      emailVerifiedAt: row.emailVerifiedAt,
      suspensionReason: row.suspensionReason,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  protected toPersistence(user: User): NewUserRow {
    return {
      email: user.email.value,
      status: user.status,
      emailVerifiedAt: user.emailVerifiedAt,
      suspensionReason: user.suspensionReason,
    };
  }
}
