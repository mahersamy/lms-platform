import { Injectable } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { BaseRepository, TransactionManager } from '@lms/infra-database';
import { Session } from '../../../domain';
import type {
  RotateRefreshTokenInput,
  SessionRepository,
} from '../../../application/ports/session.repository';
import {
  sessionsTable,
  type NewSessionRow,
  type SessionRow,
  type SessionsTable,
} from './sessions.schema';

@Injectable()
export class DrizzleSessionRepository
  extends BaseRepository<SessionsTable, Session>
  implements SessionRepository
{
  protected readonly table: SessionsTable = sessionsTable;

  constructor(tx: TransactionManager) {
    super(tx);
  }

  async rotateRefreshToken(
    input: RotateRefreshTokenInput,
  ): Promise<Session | null> {
    return this.execute(async () => {
      const [row] = (await this.db
        .update(this.table)
        .set({
          refreshTokenHash: input.newRefreshTokenHash,
          expiresAt: input.newExpiresAt,
        })
        .where(
          and(
            eq(this.table.id, input.sessionId),
            eq(this.table.refreshTokenHash, input.expectedRefreshTokenHash),
            isNull(this.table.revokedAt),
            gt(this.table.expiresAt, input.now),
          ),
        )
        .returning()) as SessionRow[];

      return row ? this.toDomain(row) : null;
    });
  }

  async revokeById(sessionId: string, revokedAt: Date): Promise<void> {
    await this.execute(async () => {
      await this.db
        .update(this.table)
        .set({ revokedAt })
        .where(
          and(eq(this.table.id, sessionId), isNull(this.table.revokedAt)),
        );
    });
  }

  protected toDomain(row: SessionRow): Session {
    return Session.reconstitute({
      id: row.id,
      userId: row.userId,
      refreshTokenHash: row.refreshTokenHash,
      expiresAt: row.expiresAt,
      revokedAt: row.revokedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  protected toPersistence(session: Session): NewSessionRow {
    return {
      userId: session.userId,
      refreshTokenHash: session.refreshTokenHash,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
    };
  }
}
