import type { UserStatus } from '../../domain';
import type { LoginSessionOutput } from '../../application/use-cases/login-session/login-session.output';
import type { LoginUserOutput } from '../../application/use-cases/login-user/login-user.output';
import type { RegisterUserOutput } from '../../application/use-cases/register-user/register-user.output';

export class RegisterResponseDto {
  id!: string;
  email!: string;
  status!: UserStatus;
  emailVerifiedAt!: Date | null;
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
  id!: string;
  email!: string;
  status!: UserStatus;
  emailVerifiedAt!: Date | null;
  isEmailVerified!: boolean;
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
  accessToken!: string;
  accessTokenExpiresAt!: Date;
  user!: AuthenticatedUserResponseDto;

  static fromSessionOutput(output: LoginSessionOutput): LoginResponseDto {
    const dto = new LoginResponseDto();
    dto.accessToken = output.accessToken;
    dto.accessTokenExpiresAt = output.accessTokenExpiresAt;
    dto.user = AuthenticatedUserResponseDto.fromOutput(output.user);
    return dto;
  }
}
