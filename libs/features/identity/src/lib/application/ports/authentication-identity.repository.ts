import type { Repository } from '@lms/shared-kernel';
import type {
  AuthenticationIdentity,
  AuthenticationProvider,
} from '../../domain';

export const AUTHENTICATION_IDENTITY_REPOSITORY = Symbol(
  'AUTHENTICATION_IDENTITY_REPOSITORY',
);

export interface AuthenticationIdentityRepository
  extends Repository<AuthenticationIdentity> {

  findByProviderSubject(
    provider: AuthenticationProvider,
    providerSubject: string,
  ): Promise<AuthenticationIdentity | null>;

  findByUserId(userId: string): Promise<AuthenticationIdentity[]>;

}
