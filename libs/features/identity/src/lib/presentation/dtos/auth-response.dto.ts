import { ApiProperty } from '@nestjs/swagger';
import { UserStatus } from '../../domain';
import type { LoginSessionOutput } from '../../application/use-cases/login-session/login-session.output';
import type { LoginUserOutput } from '../../application/use-cases/login-user/login-user.output';
import type { RegisterUserOutput } from '../../application/use-cases/register-user/register-user.output';

export class RegisterResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'learner@example.com' })
  email!: string;

  @ApiProperty({ enum: UserStatus, example: UserStatus.PENDING_VERIFICATION })
  status!: UserStatus;

  @ApiProperty({ type: Date, nullable: true, example: null })
  emailVerifiedAt!: Date | null;

  @ApiProperty({ type: Date, nullable: true })
  createdAt!: Date | null;

  static fromOutput(output: RegisterUserOutput): RegisterResponseDto {
    const dto = new RegisterResponseDto();
    dto.id = output.id;
    dto.email = output.email;
    dto.status = output.status;
    dto.emailVerifiedAt = output.emailVerifiedAt;
    dto.createdAt = output.createdAt;
    return dto;
  }
}

export class AuthenticatedUserResponseDto {
  @ApiProperty({ format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'learner@example.com' })
  email!: string;

  @ApiProperty({ enum: UserStatus, example: UserStatus.ACTIVE })
  status!: UserStatus;

  @ApiProperty({ type: Date, nullable: true, example: null })
  emailVerifiedAt!: Date | null;

  @ApiProperty({ example: false })
  isEmailVerified!: boolean;

  @ApiProperty({ example: false })
  canAccessProtectedFeatures!: boolean;

  static fromOutput(output: LoginUserOutput): AuthenticatedUserResponseDto {
    const dto = new AuthenticatedUserResponseDto();
    dto.id = output.id;
    dto.email = output.email;
    dto.status = output.status;
    dto.emailVerifiedAt = output.emailVerifiedAt;
    dto.isEmailVerified = output.isEmailVerified;
    dto.canAccessProtectedFeatures = output.canAccessProtectedFeatures;
    return dto;
  }
}

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT access token' })
  accessToken!: string;

  @ApiProperty({ type: Date })
  accessTokenExpiresAt!: Date;

  @ApiProperty({ type: () => AuthenticatedUserResponseDto })
  user!: AuthenticatedUserResponseDto;

  static fromSessionOutput(output: LoginSessionOutput): LoginResponseDto {
    const dto = new LoginResponseDto();
    dto.accessToken = output.accessToken;
    dto.accessTokenExpiresAt = output.accessTokenExpiresAt;
    dto.user = AuthenticatedUserResponseDto.fromOutput(output.user);
    return dto;
  }
}
