import { PasswordHashService } from './password-hash.service';

describe('PasswordHashService', () => {
  let service: PasswordHashService;

  beforeEach(() => {
    service = new PasswordHashService();
  });

  it('produces a valid Argon2id hash', async () => {
    const hash = await service.hash('MySecretPassword123!');

    expect(hash).toBeDefined();
    expect(hash.startsWith('$argon2id$')).toBe(true);
  });

  it('generates different hashes for identical passwords due to random salting', async () => {
    const password = 'ConsistentPassword123!';
    const hash1 = await service.hash(password);
    const hash2 = await service.hash(password);

    expect(hash1).not.toBe(hash2);
  });

  it('verifies correctly with the matching password', async () => {
    const password = 'StrongAuthPassword#2026';
    const hash = await service.hash(password);

    const isValid = await service.verify(password, hash);
    expect(isValid).toBe(true);
  });

  it('fails verification with an incorrect password', async () => {
    const hash = await service.hash('CorrectPassword123!');

    const isValid = await service.verify('WrongPassword456!', hash);
    expect(isValid).toBe(false);
  });

  it('returns false when verifying against a malformed hash', async () => {
    const isValid = await service.verify('AnyPassword', 'not-a-valid-argon2-hash');
    expect(isValid).toBe(false);
  });
});
