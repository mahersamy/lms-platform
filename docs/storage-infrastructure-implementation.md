# File Storage Infrastructure Implementation

## 1. Executive Summary

This document details the architectural design, implementation, and test verification of the **File Storage Infrastructure Library (`@lms/infra-storage`)** for the LearnHub platform using Cloudinary as the initial provider.

The implementation follows the exact provider pattern used across `@lms/infra-database` and `@lms/infra-redis`:
- Configuration is injected directly from `APP_CONFIG` via `storage.provider.ts`.
- All provider details are encapsulated behind the provider-agnostic `FileStorage` interface and `FILE_STORAGE` symbol.
- No redundant helper config files are used.

---

## 2. Architecture & Components

```
┌─────────────────────────────────────────────────────────────┐
│                      Consuming Feature Module               │
│                  (e.g., Identity, Courses, Branding)         │
│  - Determines upload purpose, constraints, and destination  │
│  - Authorizes caller and validates business context         │
│  - Injects FILE_STORAGE via dependency injection            │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               @lms/infra-storage (FileStorage)              │
│  - createUploadAuthorization(folder, limits, formats)       │
│  - getFile(publicId, resourceType)                          │
│  - deleteFile(publicId, resourceType)                       │
└──────────────────────────────┬──────────────────────────────┘
                               │
       ┌───────────────────────┴───────────────────────┐
       ▼                                               ▼
┌───────────────────────────────┐     ┌─────────────────────────────────┐
│ @lms/infra-config             │     │ Cloudinary Node SDK (v2)        │
│ - CLOUDINARY_CLOUD_NAME       │     │ - api_sign_request (HMAC SHA)   │
│ - CLOUDINARY_API_KEY          │────▶│ - api.resource (verification)   │
│ - CLOUDINARY_API_SECRET       │     │ - uploader.destroy (idempotent) │
└───────────────────────────────┘     └─────────────────────────────────┘
```

### 2.1 Provider Factory Pattern
Matching `database.provider.ts` and `redis.provider.ts`:
```typescript
export const fileStorageProvider: Provider = {
  provide: FILE_STORAGE,
  inject: [APP_CONFIG],
  useFactory: (config: AppConfig) => {
    return new CloudinaryStorageAdapter(config);
  },
};
```

---

## 3. Public Contract & Types

### 3.1 Injection Token
- `FILE_STORAGE` symbol defined in `libs/infrastructure/storage/src/lib/storage.constants.ts`.

### 3.2 FileStorage Contract
Defined in `libs/infrastructure/storage/src/lib/contracts/file-storage.contract.ts`:
```typescript
export interface FileStorage {
  createUploadAuthorization(
    input: CreateUploadAuthorizationInput,
  ): Promise<UploadAuthorization>;

  getFile(input: GetStoredFileInput): Promise<StoredFile>;

  deleteFile(input: DeleteStoredFileInput): Promise<void>;
}
```

### 3.3 Data Types
Defined in `libs/infrastructure/storage/src/lib/types/storage.types.ts`:
- `StorageResourceType`: `'image' | 'raw' | 'video'`.
- `CreateUploadAuthorizationInput`: `{ folder, resourceType, allowedFormats, maxFileSizeBytes, expiresInSeconds? }`.
- `UploadAuthorization`: `{ provider: 'cloudinary', uploadUrl, apiKey, timestamp, signature, folder, resourceType, allowedFormats, maxFileSizeBytes }`.
  The Cloudinary `apiSecret` is strictly kept on the server and never returned in `UploadAuthorization`.
- `StoredFile`: `{ publicId, resourceType, format, bytes, secureUrl, createdAt }`.
- `DeleteStoredFileInput`: `{ publicId, resourceType }`.

---

## 4. Verification & Quality Assurance Results

| Suite | Status | Results |
|---|---|---|
| **Storage Unit Tests** (`nx test storage`) | Passed | 13 / 13 passed |
| **Config Unit Tests** (`nx test config`) | Passed | 24 / 24 passed |
| **Crypto Unit Tests** (`nx test crypto`) | Passed | 22 / 22 passed |
| **API Unit Tests** (`nx test api`) | Passed | 2 / 2 passed |
| **Workspace Linting** (`nx run-many -t lint`) | Passed | 13 / 13 projects passed |
| **Storage Build** (`nx build storage`) | Passed | Clean compilation |
| **API Webpack Build** (`nx build api`) | Passed | Clean build |
