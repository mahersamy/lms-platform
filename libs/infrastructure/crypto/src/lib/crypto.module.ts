import { Module } from '@nestjs/common';
import { ConfigModule } from '@lms/infra-config';
import { PasswordHashService } from './password-hash/password-hash.service';
import { HashService } from './hashing/hash.service';
import { EncryptionService } from './encryption/encryption.service';

@Module({
  imports: [ConfigModule],
  providers: [
    PasswordHashService,
    HashService,
    EncryptionService,
  ],
  exports: [
    PasswordHashService,
    HashService,
    EncryptionService,
  ],
})
export class CryptoModule {}
