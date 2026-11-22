import { Module } from '@nestjs/common';
import { CryptoModule } from '@lms/infra-crypto';

@Module({
  imports: [CryptoModule],
  controllers: [],
  providers: [],
  exports: [CryptoModule],
})
export class IdentityModule {}
