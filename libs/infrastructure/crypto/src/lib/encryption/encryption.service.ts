import { Inject, Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import type { AppConfig } from '@lms/infra-config';
import { APP_CONFIG } from '@lms/infra-config';

/**
 * Authenticated Encryption Service using AES-256-GCM.
 *
 * Formats encrypted payloads as:
 *   version : iv (base64) : authTag (base64) : ciphertext (base64)
 *
 * Ensures confidentiality and integrity. Modifying any part of the ciphertext,
 * IV, or authTag causes decryption to fail.
 */
@Injectable()
export class EncryptionService {
  private readonly key: Buffer;

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    this.key = config.crypto.encryptionKey;
    if (this.key.length !== 32) {
      throw new Error(
        'EncryptionService: Encryption key must be exactly 32 bytes (256 bits)',
      );
    }
  }

  /**
   * Encrypts plaintext string using AES-256-GCM with a fresh 96-bit IV.
   *
   * @param plaintext String to encrypt
   * @returns Versioned serialized payload: `v1:iv:authTag:ciphertext`
   */
  encrypt(plaintext: string): string {
    // 96-bit (12-byte) initialization vector recommended for GCM
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv);

    const ciphertext = Buffer.concat([
      cipher.update(plaintext, 'utf8'),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return `v1:${iv.toString('base64')}:${authTag.toString('base64')}:${ciphertext.toString('base64')}`;
  }

  /**
   * Decrypts an authenticated encrypted payload.
   *
   * @param encryptedValue Serialized payload from encrypt()
   * @returns Original decrypted plaintext
   * @throws Error if payload is malformed, version unsupported, or tampering detected.
   */
  decrypt(encryptedValue: string): string {
    if (!encryptedValue || typeof encryptedValue !== 'string') {
      throw new Error('Decryption failed: malformed payload');
    }

    const parts = encryptedValue.split(':');
    if (parts.length !== 4) {
      throw new Error('Decryption failed: invalid payload structure');
    }

    const [version, ivB64, authTagB64, ciphertextB64] = parts;

    if (version !== 'v1') {
      throw new Error(`Decryption failed: unsupported encryption version "${version}"`);
    }

    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(authTagB64, 'base64');
    const ciphertext = Buffer.from(ciphertextB64, 'base64');

    if (iv.length !== 12 || authTag.length !== 16) {
      throw new Error('Decryption failed: invalid IV or authentication tag size');
    }

    try {
      const decipher = createDecipheriv('aes-256-gcm', this.key, iv);
      decipher.setAuthTag(authTag);

      const decrypted = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
      ]);

      return decrypted.toString('utf8');
    } catch {
      throw new Error('Decryption failed: payload tampering or incorrect key');
    }
  }
}
