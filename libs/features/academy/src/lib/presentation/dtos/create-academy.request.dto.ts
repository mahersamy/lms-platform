import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateAcademyRequestDto {
  @ApiProperty({
    example: 'LearnHub Engineering Academy',
    minLength: 2,
    maxLength: 120,
    description: 'Academy display name',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({
    example: 'learnhub-engineering',
    minLength: 3,
    maxLength: 63,
    description:
      'Unique normalized URL slug (lowercase alphanumeric and single hyphens)',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(63)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'slug must contain only lowercase alphanumeric characters separated by single hyphens',
  })
  slug!: string;

  @ApiPropertyOptional({
    example: 'Software engineering courses and cohorts',
    maxLength: 2000,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @ApiPropertyOptional({
    example: 'academies/learnhub-engineering/logo.png',
    maxLength: 500,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logo?: string | null;
}
