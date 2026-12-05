import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { NormalizedEmail } from './email.decorator';

export class RegisterRequestDto {
  @NormalizedEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}
