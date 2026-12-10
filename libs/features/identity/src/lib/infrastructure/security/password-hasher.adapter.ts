import { Injectable } from '@nestjs/common';
import { PasswordHashService } from '@lms/infra-crypto';
import type { PasswordHasher } from '../../application/ports/password-hasher';

@Injectable()
export class PasswordHasherAdapter implements PasswordHasher {
  constructor(private readonly passwordHashService: PasswordHashService) {}

  hash(plainTextPassword: string): Promise<string> {
    return this.passwordHashService.hash(plainTextPassword);
  }

  verify(plainTextPassword: string, passwordHash: string): Promise<boolean> {
    return this.passwordHashService.verify(plainTextPassword, passwordHash);
  }
}
