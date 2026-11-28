export type StorageResourceType = 'image' | 'raw' | 'video';

export interface CreateUploadAuthorizationInput {
  /** Backend-controlled destination folder (e.g. "learnhub/users/123/avatars") */
  folder: string;
  resourceType: StorageResourceType;
  /** Allowed MIME sub-types / file extensions (e.g. ['jpg', 'png', 'webp']). */
  allowedFormats: string[];
  /** Maximum allowed file size in bytes. */
  maxFileSizeBytes: number;
  /**
   * How long (in seconds) the authorization remains valid.
   * Defaults to 300 (5 minutes) when omitted.
   */
  expiresInSeconds?: number;
}

export interface UploadAuthorization {
  provider: string;
  uploadUrl: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: StorageResourceType;
  allowedFormats: string[];
  maxFileSizeBytes: number;
}

export interface GetStoredFileInput {
  publicId: string;
  resourceType: StorageResourceType;
}

export interface StoredFile {
  publicId: string;
  resourceType: StorageResourceType;
  format: string;
  bytes: number;
  secureUrl: string;
  createdAt: Date;
}

export interface DeleteStoredFileInput {
  publicId: string;
  resourceType: StorageResourceType;
}
