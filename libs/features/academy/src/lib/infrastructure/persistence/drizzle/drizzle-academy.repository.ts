import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { BaseRepository, TransactionManager } from '@lms/infra-database';
import { Academy, AcademySlug } from '../../../domain';
import type { AcademyRepository } from '../../../application/ports/academy.repository';
import {
  academiesTable,
  type AcademiesTable,
  type AcademyRow,
  type NewAcademyRow,
} from './academies.schema';

@Injectable()
export class DrizzleAcademyRepository
  extends BaseRepository<AcademiesTable, Academy>
  implements AcademyRepository
{
  protected readonly table: AcademiesTable = academiesTable;

  constructor(tx: TransactionManager) {
    super(tx);
  }

  async findBySlug(slug: AcademySlug): Promise<Academy | null> {
    return this.execute(async () => {
      const [row] = (await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.slug, slug.value))
        .limit(1)) as AcademyRow[];

      return row ? this.toDomain(row) : null;
    });
  }

  protected toDomain(row: AcademyRow): Academy {
    return Academy.reconstitute({
      id: row.id,
      name: row.name,
      slug: AcademySlug.create(row.slug),
      description: row.description,
      logo: row.logo,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  protected toPersistence(academy: Academy): NewAcademyRow {
    return {
      name: academy.name,
      slug: academy.slug.value,
      description: academy.description,
      logo: academy.logo,
      status: academy.status,
    };
  }
}
