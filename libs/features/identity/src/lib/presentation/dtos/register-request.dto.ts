import { IsNotEmpty, IsString, IsStrongPassword, MaxLength, MinLength } from 'class-validator';
import { NormalizedEmail } from './email.decorator';

export class RegisterRequestDto {
  @NormalizedEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @IsStrongPassword()
  @MaxLength(128)
  password!: string;
}
