import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';

/**
 * General-purpose hashing service using SHA-256 for fingerprints,
 * checksums, and non-reversible integrity identifiers.
 *
 * NOTE: DO NOT use this service for password hashing. Use PasswordHashService instead.
 */
@Injectable()
export class HashService {
  /**
   * Computes a deterministic SHA-256 hexadecimal digest of the given value.
   *
   * @param value String or Buffer to hash
   * @returns Lowercase hexadecimal digest
   */
  sha256(value: string | Buffer): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
