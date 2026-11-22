# Security Baseline & Crypto Infrastructure Implementation

## 1. Executive Summary

This document details the architectural design, implementation, and test verification of the **Security Baseline (Phase 1)** and the new **Crypto Infrastructure Library (`@lms/infra-crypto`)** for the LMS Platform.

All implementations strictly follow Modular Monolith principles, NestJS standards, OWASP cryptographic guidelines, and Nx boundary constraints.

---

## 2. Architecture & Components

```
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway (apps/api)                 │
│  - Helmet HTTP Security Headers                             │
│  - CORS Policy (Configurable Origins)                       │
│  - Tiered ThrottlerGuard (Redis Distributed Storage)        │
│  - Sanitized Global Exception Filter                        │
└──────────────────────────────┬──────────────────────────────┘
                               │
       ┌───────────────────────┴───────────────────────┐
       ▼                                               ▼
┌───────────────────────────────┐     ┌─────────────────────────────────┐
│ @lms/infra-config             │     │ @lms/infra-crypto               │
│ - Strict Whitespace Checks    │     │ - PasswordHashService (Argon2id)│
│ - Production Secret Rejection │────▶│ - EncryptionService (AES-256-GCM│
│ - Crypto Keys Validation      │     │ - HmacService (HMAC-SHA256)     │
│ - AppConfig Mapping           │     │ - HashService (SHA-256)         │
└───────────────────────────────┘     └────────────────┬────────────────┘
                                                       │
                                                       ▼
                                      ┌─────────────────────────────────┐
                                      │ @lms/feature-identity           │
                                      │ - Injected into IdentityModule  │
                                      └─────────────────────────────────┘
```

---

## 3. Security Baseline (Phase 1)

### 3.1 Configuration & Secrets Hardening (`@lms/infra-config`)
- **Files**: `libs/infrastructure/config/src/lib/env.validation.ts`, `app-config.ts`
- **Key Enhancements**:
  1. **Whitespace Rejection**: Added `@Matches(/\S/, { message: '$property must not be empty or contain only whitespace' })` across required connection credentials and secret keys (`POSTGRES_HOST`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `REDIS_HOST`, `REDIS_PASSWORD`, `CRYPTO_ENCRYPTION_KEY`, `CRYPTO_HMAC_SECRET`). Passwords are not trimmed to preserve exact secret values.
  2. **Production Placeholder Blocking**: `validateProductionSecrets()` rejects placeholder passwords (`change_me_locally`, `0123456789abcdef...`) in production environments (`NODE_ENV=production`) case-insensitively, without printing raw values in error logs.
  3. **Crypto Secrets Validation**: `validateCryptoSecrets()` ensures `CRYPTO_ENCRYPTION_KEY` is a valid Base64 string decoding to exactly 32 bytes (256 bits), and `CRYPTO_HMAC_SECRET` contains at least 16 characters.
  4. **Typed Application Configuration**: `AppConfig` exposes `crypto: { encryptionKey: Buffer, hmacSecret: string }`.
  5. **Automated Test Suite**: Added `libs/infrastructure/config/src/lib/env.validation.spec.ts` covering 23 test cases (valid environments, whitespace strings, missing fields, placeholder rejections in production, and crypto keys).

### 3.2 HTTP & Gateway Security (`apps/api`)
- **Files**: `apps/api/src/main.ts`, `apps/api/src/app/app.module.ts`, `libs/infrastructure/http/src/lib/filters/all-exceptions.filter.ts`
- **Key Enhancements**:
  1. **Helmet HTTP Headers**: Configured `helmet()` to enforce standard security headers (Content Security Policy, HTTP Strict Transport Security, X-Content-Type-Options, DNS Prefetch Control, Frameguard).
  2. **Strict CORS Policy**: Restricted cross-origin access using `app.enableCors()` with configurable origin via `CORS_ORIGIN`, permitted HTTP methods (`GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS`), and allowed headers (`Content-Type,Accept,Authorization,X-Requested-With`).
  3. **Tiered Redis Rate Limiting**:
     - Configured `ThrottlerModule.forRootAsync` with `@nest-lab/throttler-storage-redis` powered by the shared `REDIS_CLIENT` provider.
     - Applied 3 distinct throttler tiers:
       - `short`: 5 requests per 1 second
       - `medium`: 20 requests per 10 seconds
       - `long`: 60 requests per 60 seconds
     - Registered globally via `APP_GUARD` -> `ThrottlerGuard`.
  4. **Error Sanitization**: `AllExceptionsFilter` strips internal database queries, stack traces, and sensitive diagnostic information from public API responses in non-development environments, while attaching correlation IDs for observability.
  5. **Redis Upgrade**: Updated `docker-compose.yaml` to `image: redis:8.10-alpine`.

---

## 4. Crypto Infrastructure Library (`@lms/infra-crypto`)

The library is located at `libs/infrastructure/crypto` and aliased as `@lms/infra-crypto`. It encapsulates all platform cryptographic operations.

### 4.1 Services Overview

| Service | Technology / Algorithm | Responsibility & Security Guarantees |
|---|---|---|
| **`PasswordHashService`** | `argon2` (Argon2id) | Passwords only. Memory cost: 64 MiB (`65536`), Time cost: 3 iterations, Parallelism: 4 threads. Automatic cryptographically secure random salt generation. Constant-time verification. |
| **`HashService`** | `node:crypto` (SHA-256) | General-purpose, deterministic hashing (fingerprints, checksums). Returns lowercase hexadecimal digests. Not for passwords. |
| **`EncryptionService`** | `node:crypto` (AES-256-GCM) | Authenticated symmetric encryption and decryption. Requires 32-byte key from `AppConfig`. Generates fresh 12-byte (96-bit) IV per encryption. Stores 16-byte authentication tag in versioned format `v1:<iv>:<tag>:<ciphertext>`. Detects tampering. |
| **`HmacService`** | `node:crypto` (HMAC-SHA256) | Message signing and constant-time verification using `crypto.timingSafeEqual` with buffer length validation to protect against timing attacks and buffer mismatch errors. |

### 4.2 Key APIs

- **`PasswordHashService`** (`src/lib/password-hash/password-hash.service.ts`):
  ```typescript
  async hash(password: string): Promise<string>
  async verify(password: string, hashedPassword: string): Promise<boolean>
  ```
- **`EncryptionService`** (`src/lib/encryption/encryption.service.ts`):
  ```typescript
  encrypt(plaintext: string): string
  decrypt(encryptedValue: string): string
  ```
  Payload format: `v1:<iv_base64>:<authTag_base64>:<ciphertext_base64>`
- **`HmacService`** (`src/lib/hmac/hmac.service.ts`):
  ```typescript
  sign(value: string): string
  verify(value: string, signature: string): boolean
  ```
- **`HashService`** (`src/lib/hashing/hash.service.ts`):
  ```typescript
  sha256(value: string | Buffer): string
  ```

---

## 5. Feature Integration

`CryptoModule` is imported and exported in `IdentityModule` (`libs/features/identity/src/lib/identity.module.ts`), allowing feature services (such as user registration and authentication use cases) to directly inject `PasswordHashService`.

---

## 6. Tooling & Workspace Fixes

1. **pnpm Addon Build Permissions**:
   - `argon2` requires native binary compilation.
   - Added to `pnpm-workspace.yaml`:
     ```yaml
     allowBuilds:
       argon2: true
     ```
2. **Jest ESM Resolution for `@nestjs/config` v12**:
   - `@nestjs/config` v12 is pure ESM, causing syntax errors in CommonJS Jest runs.
   - Added `tools/test-stubs/nestjs-config.stub.ts` and mapped it in `jest.preset.js`:
     ```javascript
     moduleNameMapper: {
       '^@nestjs/config$': '<rootDir>/../../tools/test-stubs/nestjs-config.stub.ts',
     }
     ```

---

## 7. Verification Results

| Suite | Status | Results |
|---|---|---|
| **Config Unit Tests** (`nx test config`) | Passed | 23 / 23 passed |
| **Crypto Unit Tests** (`nx test crypto`) | Passed | 22 / 22 passed |
| **API Unit Tests** (`nx test api`) | Passed | 2 / 2 passed |
| **Workspace Linting** (`nx run-many -t lint`) | Passed | 12 / 12 projects passed |
| **TypeScript Build** (`nx build crypto`) | Passed | Clean build |
| **Webpack Build** (`nx build api`) | Passed | Clean build |
