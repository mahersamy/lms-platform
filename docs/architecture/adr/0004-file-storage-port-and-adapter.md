# ADR 0004 — File Storage Port and Adapter Architecture

**Date:** 2026-11-26  
**Status:** Accepted

## Context

Feature modules in LearnHub (such as `identity` for user profile avatars and `courses` for thumbnails and lesson assets) require secure, resilient file storage capabilities. Direct coupling of feature modules to a specific storage provider (e.g. Cloudinary, AWS S3, Cloudflare R2) creates tight vendor lock-in, leaks third-party SDK dependencies into domain logic, and complicates automated unit and integration testing.

## Decision

1. **Port in Shared Layer (`@lms/shared-storage`)**:
   - Define a small, provider-agnostic `FileStorage` contract with operations:
     - `createUploadAuthorization(input)`: Generates cryptographically signed upload authorizations.
     - `getFile(input)`: Fetches normalized stored file metadata (`publicId`, `format`, `bytes`, `secureUrl`).
     - `deleteFile(input)`: Idempotently deletes an asset by its storage key.
   - Injectable via `FILE_STORAGE` injection token symbol.
   - Includes `InMemoryFileStorage` test double for offline unit and integration tests.

2. **Adapter in Infrastructure Layer (`@lms/infra-cloudinary-storage`)**:
   - Implements `FileStorage` using the Cloudinary Node SDK.
   - Encapsulated inside `@Global() CloudinaryStorageModule`.
   - Credentials configured solely through typed `AppConfig.cloudinary` (derived from validated `CLOUDINARY_*` environment variables).
   - Strictly forbidden from leaking Cloudinary SDK types into feature modules.

3. **Signed Direct Upload Workflow**:
   - **Step 1 (Authorization)**: Client requests an upload ticket from the feature endpoint (`POST /me/avatar/upload-ticket`). The feature verifies authentication and calls `storage.createUploadAuthorization` with backend-enforced folder and policy constraints.
   - **Step 2 (Direct Upload)**: Client uploads the file directly to Cloudinary using the signature and timestamp from the ticket.
   - **Step 3 (Server Verification & Persistence)**: Client submits `publicId` to `POST /me/avatar/confirm`. The backend verifies that `publicId` starts with `avatars/<userId>/`, calls `storage.getFile`, validates format and byte limits against feature policy, updates PostgreSQL, and deletes any previous avatar. If policy constraints are violated, the uploaded asset is purged immediately.

## Consequences

- **Module Boundaries**: Features depend only on `@lms/shared-storage`. Nx boundary linter rules enforce that no feature imports `@lms/infra-cloudinary-storage` or `cloudinary`.
- **Security**: Cloudinary API Secret never reaches the frontend or client devices. Signed direct uploads prevent unauthorized writes to arbitrary directories.
- **Provider Swappability**: Changing the storage provider (e.g., to S3 or Google Cloud Storage) requires implementing a new adapter without touching feature domain/application code.
- **Testability**: All feature use-case tests execute deterministically in memory without network calls or mocked HTTP endpoints.
