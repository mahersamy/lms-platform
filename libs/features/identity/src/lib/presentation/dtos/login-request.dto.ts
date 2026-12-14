import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsStrongPassword, MaxLength } from 'class-validator';
import { NormalizedEmail } from './email.decorator';

export class LoginRequestDto {
  @ApiProperty({
    example: 'learner@example.com',
    description: 'User email address',
  })
  @NormalizedEmail()
  email!: string;

  @ApiProperty({
    example: 'StrongPassword123!',
    maxLength: 128,
    writeOnly: true,
  })
  @IsString()
  @IsNotEmpty()
  @IsStrongPassword()
  @MaxLength(128)
  password!: string;
}
