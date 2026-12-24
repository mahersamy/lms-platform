import { Global, Module } from '@nestjs/common';
import { IdentityModule, IdentityUserEligibilityReader } from '@lms/identity';
import { USER_ELIGIBILITY_READER, type UserEligibilityReader } from '@lms/shared-kernel';

/**
 * Composition-root bridge (ADR 0002) exposing Identity's shared
 * USER_ELIGIBILITY_READER contract globally without coupling downstream
 * features (like Academy) directly to IdentityModule.
 */
@Global()
@Module({
  imports: [IdentityModule],
  providers: [
    {
      provide: USER_ELIGIBILITY_READER,
      useFactory: (reader: UserEligibilityReader) => reader,
      inject: [IdentityUserEligibilityReader],
    },
  ],
  exports: [USER_ELIGIBILITY_READER],
})
export class UserEligibilityBridgeModule {}
