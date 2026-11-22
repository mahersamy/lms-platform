import { Module } from '@nestjs/common';
import { ConfigModule } from '@lms/infra-config';
import { PasswordHashService } from './password-hash/password-hash.service';
import { HashService } from './hashing/hash.service';
import { EncryptionService } from './encryption/encryption.service';
import { HmacService } from './hmac/hmac.service';

@Module({
  imports: [ConfigModule],
  providers: [
    PasswordHashService,
    HashService,
    EncryptionService,
    HmacService,
  ],
  exports: [
    PasswordHashService,
    HashService,
    EncryptionService,
    HmacService,
  ],
})
export class CryptoModule {}
