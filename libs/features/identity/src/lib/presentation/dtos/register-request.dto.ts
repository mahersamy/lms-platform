import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsStrongPassword, MaxLength, MinLength } from 'class-validator';
import { NormalizedEmail } from './email.decorator';

export class RegisterRequestDto {
  @ApiProperty({
    example: 'learner@example.com',
    description: 'User email address',
  })
  @NormalizedEmail()
  email!: string;

  @ApiProperty({
    example: 'StrongPassword123!',
    minLength: 8,
    maxLength: 128,
    writeOnly: true,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @IsStrongPassword()
  @MaxLength(128)
  password!: string;
}
