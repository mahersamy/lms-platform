import { User } from './user.aggregate';
import { UserStatus } from './user-status.enum';
import { Email } from './value-objects/email.value-object';
import { InvalidUserLifecycleTransitionError } from '../errors/invalid-user-lifecycle-transition.error';

describe('User Aggregate Root', () => {
  const email = Email.create('student@learnhub.com');

  describe('registration', () => {
    it('creates a new user with PENDING_VERIFICATION and unverified email', () => {
      const user = User.register({ email });

      expect(user.id).toBeNull();
      expect(user.email.equals(email)).toBe(true);
      expect(user.status).toBe(UserStatus.PENDING_VERIFICATION);
      expect(user.emailVerifiedAt).toBeNull();
      expect(user.isEmailVerified).toBe(false);
      expect(user.createdAt).toBeNull();
      expect(user.updatedAt).toBeNull();
    });
  });

  describe('email verification and activation', () => {
    it('transitions PENDING_VERIFICATION to ACTIVE upon email verification', () => {
      const user = User.register({ email });
      const verificationTime = new Date('2026-11-29T12:00:00Z');

      user.verifyEmail(verificationTime);

      expect(user.status).toBe(UserStatus.ACTIVE);
      expect(user.emailVerifiedAt).toEqual(verificationTime);
      expect(user.isEmailVerified).toBe(true);
    });

    it('throws error when verifying a deactivated user', () => {
      const user = User.register({ email });
      user.deactivate();

      expect(() => user.verifyEmail()).toThrow(InvalidUserLifecycleTransitionError);
    });
  });

  describe('suspension and reinstatement', () => {
    it('allows suspending an ACTIVE user without erasing email verification timestamp', () => {
      const user = User.register({ email });
      const verificationTime = new Date('2026-11-29T10:00:00Z');
      user.verifyEmail(verificationTime);

      user.suspend('Terms of service violation');

      expect(user.status).toBe(UserStatus.SUSPENDED);
      // Invariant: suspending must not erase evidence that email was verified
      expect(user.emailVerifiedAt).toEqual(verificationTime);
      expect(user.isEmailVerified).toBe(true);
    });

    it('rejects suspending a user that is not ACTIVE', () => {
      const user = User.register({ email }); // PENDING_VERIFICATION

      expect(() => user.suspend('Violation')).toThrow(InvalidUserLifecycleTransitionError);
    });

    it('reinstates a SUSPENDED user back to ACTIVE', () => {
      const user = User.register({ email });
      user.verifyEmail();
      user.suspend('Violation');

      user.reinstate();

      expect(user.status).toBe(UserStatus.ACTIVE);
    });

    it('rejects reinstating a user that is not SUSPENDED', () => {
      const user = User.register({ email });
      user.verifyEmail(); // ACTIVE

      expect(() => user.reinstate()).toThrow(InvalidUserLifecycleTransitionError);
    });
  });

  describe('deactivation', () => {
    it('deactivates an active user', () => {
      const user = User.register({ email });
      user.verifyEmail();

      user.deactivate();

      expect(user.status).toBe(UserStatus.DEACTIVATED);
    });

    it('deactivates a pending user (abandoned registration cleanup)', () => {
      const user = User.register({ email });

      user.deactivate();

      expect(user.status).toBe(UserStatus.DEACTIVATED);
    });

    it('is idempotent when deactivating already deactivated user', () => {
      const user = User.register({ email });
      user.deactivate();

      expect(() => user.deactivate()).not.toThrow();
      expect(user.status).toBe(UserStatus.DEACTIVATED);
    });
  });

  describe('reconstitution', () => {
    it('reconstitutes an existing persisted user with an ID', () => {
      const persistedUser = User.reconstitute({
        id: '123e4567-e89b-12d3-a456-426614174000',
        email,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date('2026-01-01T00:00:00Z'),
        suspensionReason: null,
        createdAt: new Date('2026-01-01T00:00:00Z'),
        updatedAt: new Date('2026-01-02T00:00:00Z'),
      });

      expect(persistedUser.id).toBe('123e4567-e89b-12d3-a456-426614174000');
      expect(persistedUser.status).toBe(UserStatus.ACTIVE);
      expect(persistedUser.isEmailVerified).toBe(true);
    });
  });
});
