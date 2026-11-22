import { EncryptionService } from './encryption.service';
import type { AppConfig } from '@lms/infra-config';

describe('EncryptionService', () => {
  const validKey = Buffer.from('0123456789abcdef0123456789abcdef'); // 32 bytes
  const mockConfig = {
    crypto: {
      encryptionKey: validKey,
      hmacSecret: 'some-hmac-secret-at-least-16chars',
    },
  } as unknown as AppConfig;

  let service: EncryptionService;

  beforeEach(() => {
    service = new EncryptionService(mockConfig);
  });

  it('successfully encrypts and decrypts a plaintext round-trip', () => {
    const plaintext = 'Sensitive PII or recovery data: user@example.com';
    const encrypted = service.encrypt(plaintext);

    expect(encrypted).not.toBe(plaintext);
    expect(encrypted.startsWith('v1:')).toBe(true);

    const decrypted = service.decrypt(encrypted);
    expect(decrypted).toBe(plaintext);
  });

  it('generates fresh random IVs for distinct encryptions of identical plaintext', () => {
    const plaintext = 'Same Plaintext Twice';
    const encrypted1 = service.encrypt(plaintext);
    const encrypted2 = service.encrypt(plaintext);

    expect(encrypted1).not.toBe(encrypted2);

    const iv1 = encrypted1.split(':')[1];
    const iv2 = encrypted2.split(':')[1];
    expect(iv1).not.toBe(iv2);
  });

  it('fails decryption when ciphertext is tampered with', () => {
    const encrypted = service.encrypt('Integrity test');
    const parts = encrypted.split(':');

    // Tamper with the ciphertext payload
    const modifiedCiphertext = Buffer.from('corrupted_ciphertext').toString('base64');
    const tampered = `${parts[0]}:${parts[1]}:${parts[2]}:${modifiedCiphertext}`;

    expect(() => service.decrypt(tampered)).toThrow(/Decryption failed/);
  });

  it('fails decryption when authentication tag is tampered with', () => {
    const encrypted = service.encrypt('Auth tag test');
    const parts = encrypted.split(':');

    const tamperedTag = Buffer.from('1234567890123456').toString('base64');
    const tampered = `${parts[0]}:${parts[1]}:${tamperedTag}:${parts[3]}`;

    expect(() => service.decrypt(tampered)).toThrow(/Decryption failed/);
  });

  it('fails decryption when payload format is invalid', () => {
    expect(() => service.decrypt('invalid-payload')).toThrow(/invalid payload structure/);
  });

  it('fails decryption when version is unsupported', () => {
    const encrypted = service.encrypt('Version test');
    const unsupported = encrypted.replace(/^v1:/, 'v2:');

    expect(() => service.decrypt(unsupported)).toThrow(/unsupported encryption version/);
  });

  it('fails decryption with wrong key', () => {
    const encrypted = service.encrypt('Wrong key test');

    const otherKey = Buffer.from('fedcba9876543210fedcba9876543210'); // Different 32-byte key
    const otherService = new EncryptionService({
      crypto: { encryptionKey: otherKey, hmacSecret: 'secret' },
    } as unknown as AppConfig);

    expect(() => otherService.decrypt(encrypted)).toThrow(/Decryption failed/);
  });

  it('throws during construction if encryption key is not 32 bytes', () => {
    const shortKey = Buffer.from('too-short');
    expect(
      () =>
        new EncryptionService({
          crypto: { encryptionKey: shortKey, hmacSecret: 'secret' },
        } as unknown as AppConfig),
    ).toThrow(/Encryption key must be exactly 32 bytes/);
  });
});
