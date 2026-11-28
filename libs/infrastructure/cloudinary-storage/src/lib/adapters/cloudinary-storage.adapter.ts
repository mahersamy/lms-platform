
import { v2 as cloudinary } from 'cloudinary';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { APP_CONFIG } from '@lms/infra-config';
import type { AppConfig } from '@lms/infra-config';
import type {
  CreateUploadAuthorizationInput,
  DeleteStoredFileInput,
  FileStorage,
  GetStoredFileInput,
  StoredFile,
  UploadAuthorization,
} from '@lms/shared-storage';

export class StorageProviderError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'ASSET_NOT_FOUND'
      | 'UNAUTHORIZED'
      | 'RATE_LIMITED'
      | 'PROVIDER_ERROR',
  ) {
    super(message);
    this.name = 'StorageProviderError';
  }
}

@Injectable()
export class CloudinaryStorageAdapter implements FileStorage {
  private readonly logger = new Logger(CloudinaryStorageAdapter.name);
  private readonly cloudName: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    const { cloudName, apiKey, apiSecret } =
      config.cloudinary ?? config.storage;

    this.cloudName = cloudName;
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }

  async createUploadAuthorization(
    input: CreateUploadAuthorizationInput,
  ): Promise<UploadAuthorization> {
    const timestamp = Math.floor(Date.now() / 1000);

    const params = {
      folder: input.folder,
      timestamp,
      allowed_formats: input.allowedFormats.join(','),
      max_file_size: input.maxFileSizeBytes,
    };

    const signature = cloudinary.utils.api_sign_request(
      params,
      this.apiSecret,
    );

    return {
      provider: 'cloudinary',
      uploadUrl: `https://api.cloudinary.com/v1_1/${this.cloudName}/${input.resourceType}/upload`,
      apiKey: this.apiKey,
      timestamp,
      signature,
      folder: input.folder,
      resourceType: input.resourceType,
      allowedFormats: input.allowedFormats,
      maxFileSizeBytes: input.maxFileSizeBytes,
    };
  }

  async getFile(input: GetStoredFileInput): Promise<StoredFile> {
    try {
      const file = await cloudinary.api.resource(input.publicId, {
        resource_type: input.resourceType,
      });

      return {
        publicId: file.public_id,
        resourceType: file.resource_type,
        format: file.format ?? '',
        bytes: file.bytes,
        secureUrl: file.secure_url,
        createdAt: new Date(file.created_at),
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteFile(input: DeleteStoredFileInput): Promise<void> {
    try {
      const result = await cloudinary.uploader.destroy(input.publicId, {
        resource_type: input.resourceType,
        invalidate: true,
      });

      if (result.result === 'ok' || result.result === 'not found') {
        return;
      }

      throw new StorageProviderError(
        'Failed to delete file',
        'PROVIDER_ERROR',
      );
    } catch (error) {
      if (
        error instanceof StorageProviderError
      ) {
        throw error;
      }

      const normalized = this.handleError(error);

      // Deleting a missing file is considered successful.
      if (normalized.code === 'ASSET_NOT_FOUND') {
        return;
      }

      throw normalized;
    }
  }

  private handleError(error: unknown): StorageProviderError {
    const err = error as {
      http_code?: number;
      message?: string;
      error?: {
        http_code?: number;
        message?: string;
      };
    };

    const status = err?.http_code ?? err?.error?.http_code;
    const message =
      err?.message ?? err?.error?.message ?? 'Unknown storage error';

    if (status === 404) {
      return new StorageProviderError(
        'File not found',
        'ASSET_NOT_FOUND',
      );
    }

    if (status === 401 || status === 403) {
      this.logger.error(`Cloudinary authorization failed: ${message}`);

      return new StorageProviderError(
        'Storage authorization failed',
        'UNAUTHORIZED',
      );
    }

    if (status === 429 || status === 420) {
      this.logger.warn('Cloudinary rate limit exceeded');

      return new StorageProviderError(
        'Storage rate limit exceeded',
        'RATE_LIMITED',
      );
    }

    this.logger.error(`Cloudinary error: ${message}`);

    return new StorageProviderError(
      'Storage operation failed',
      'PROVIDER_ERROR',
    );
  }
}
