import { IsNotEmpty, IsString, IsStrongPassword, MaxLength } from 'class-validator';
import { NormalizedEmail } from './email.decorator';

export class LoginRequestDto {
  @NormalizedEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @IsStrongPassword()
  @MaxLength(128)
  password!: string;
}
