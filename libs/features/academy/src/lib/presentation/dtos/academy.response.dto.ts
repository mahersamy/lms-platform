import { ApiProperty } from '@nestjs/swagger';
import {
  AcademyRole,
  AcademyStatus,
  MembershipStatus,
} from '../../domain';
import type { CreateAcademyOutput } from '../../application/use-cases/create-academy/create-academy.output';
import type { GetAcademyDetailsOutput } from '../../application/use-cases/get-academy-details/get-academy-details.output';

export class AcademyOwnerMembershipResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  id!: string;

  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440002',
  })
  userId!: string;

  @ApiProperty({ enum: AcademyRole, example: AcademyRole.OWNER })
  role!: AcademyRole;

  @ApiProperty({ enum: MembershipStatus, example: MembershipStatus.ACTIVE })
  status!: MembershipStatus;

  @ApiProperty({ type: Date, nullable: true })
  joinedAt!: Date | null;
}

export class CreateAcademyResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({ example: 'LearnHub Engineering Academy' })
  name!: string;

  @ApiProperty({ example: 'learnhub-engineering' })
  slug!: string;

  @ApiProperty({ type: String, nullable: true, example: null })
  description!: string | null;

  @ApiProperty({ type: String, nullable: true, example: null })
  logo!: string | null;

  @ApiProperty({ enum: AcademyStatus, example: AcademyStatus.PENDING })
  status!: AcademyStatus;

  @ApiProperty({ type: () => AcademyOwnerMembershipResponseDto })
  ownerMembership!: AcademyOwnerMembershipResponseDto;

  @ApiProperty({ type: Date, nullable: true })
  createdAt!: Date | null;

  static fromOutput(output: CreateAcademyOutput): CreateAcademyResponseDto {
    const dto = new CreateAcademyResponseDto();
    dto.id = output.id;
    dto.name = output.name;
    dto.slug = output.slug;
    dto.description = output.description;
    dto.logo = output.logo;
    dto.status = output.status;

    const membershipDto = new AcademyOwnerMembershipResponseDto();
    membershipDto.id = output.ownerMembership.id;
    membershipDto.userId = output.ownerMembership.userId;
    membershipDto.role = output.ownerMembership.role;
    membershipDto.status = output.ownerMembership.status;
    membershipDto.joinedAt = output.ownerMembership.joinedAt;
    dto.ownerMembership = membershipDto;

    dto.createdAt = output.createdAt;
    return dto;
  }
}

export class AcademyTenantMembershipSummaryDto {
  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  id!: string;

  @ApiProperty({ enum: AcademyRole, example: AcademyRole.OWNER })
  role!: AcademyRole;
}

export class AcademyDetailsResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({ example: 'LearnHub Engineering Academy' })
  name!: string;

  @ApiProperty({ example: 'learnhub-engineering' })
  slug!: string;

  @ApiProperty({ type: String, nullable: true, example: null })
  description!: string | null;

  @ApiProperty({ type: String, nullable: true, example: null })
  logo!: string | null;

  @ApiProperty({ enum: AcademyStatus, example: AcademyStatus.ACTIVE })
  status!: AcademyStatus;

  @ApiProperty({ type: () => AcademyTenantMembershipSummaryDto })
  membership!: AcademyTenantMembershipSummaryDto;

  @ApiProperty({ type: Date, nullable: true })
  createdAt!: Date | null;

  @ApiProperty({ type: Date, nullable: true })
  updatedAt!: Date | null;

  static fromOutput(output: GetAcademyDetailsOutput): AcademyDetailsResponseDto {
    const dto = new AcademyDetailsResponseDto();
    dto.id = output.id;
    dto.name = output.name;
    dto.slug = output.slug;
    dto.description = output.description;
    dto.logo = output.logo;
    dto.status = output.status;

    const membership = new AcademyTenantMembershipSummaryDto();
    membership.id = output.membership.id;
    membership.role = output.membership.role;
    dto.membership = membership;

    dto.createdAt = output.createdAt;
    dto.updatedAt = output.updatedAt;
    return dto;
  }
}
