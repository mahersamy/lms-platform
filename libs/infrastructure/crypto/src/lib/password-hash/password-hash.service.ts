import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

/**
 * Service for secure password hashing and verification using Argon2id.
 *
 * Argon2id is the recommended hybrid variant of Argon2, providing
 * resistance against both side-channel and GPU-based attacks.
 */
@Injectable()
export class PasswordHashService {
  /**
   * Hashes a plaintext password using Argon2id with a cryptographically
   * secure random salt generated automatically by argon2.
   *
   * @param password Plaintext password to hash
   * @returns Formatted encoded string containing algorithm, parameters, salt, and hash.
   */
  async hash(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64 MB
      timeCost: 3,       // 3 iterations
      parallelism: 4,    // 4 threads
    });
  }

  /**
   * Verifies a candidate plaintext password against an Argon2 encoded hash.
   *
   * @param password Candidate plaintext password
   * @param hashedPassword Encoded hash to verify against
   * @returns True if password matches, false otherwise.
   */
  async verify(password: string, hashedPassword: string): Promise<boolean> {
    try {
      return await argon2.verify(hashedPassword, password);
    } catch {
      // In case of malformed hash format, fail safely without throwing
      return false;
    }
  }
}
