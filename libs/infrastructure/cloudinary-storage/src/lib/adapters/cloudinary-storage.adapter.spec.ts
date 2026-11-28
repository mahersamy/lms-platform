import { v2 as cloudinary } from 'cloudinary';
import {
  CloudinaryStorageAdapter,
  StorageProviderError,
} from './cloudinary-storage.adapter';
import type { CreateUploadAuthorizationInput } from '@lms/shared-storage';

describe('CloudinaryStorageAdapter', () => {
  const config = {
    cloudinary: {
      cloudName: 'test-cloud',
      apiKey: 'test-api-key',
      apiSecret: 'test-api-secret-value',
    },
    storage: {
      cloudName: 'test-cloud',
      apiKey: 'test-api-key',
      apiSecret: 'test-api-secret-value',
    },
  } as any;

  let adapter: CloudinaryStorageAdapter;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(cloudinary, 'config').mockImplementation(jest.fn());
    jest.spyOn(cloudinary.utils, 'api_sign_request').mockReturnValue('mock-signature-hash');
    adapter = new CloudinaryStorageAdapter(config);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('constructor', () => {
    it('initializes and configures the Cloudinary SDK with credentials', () => {
      expect(cloudinary.config).toHaveBeenCalledWith({
        cloud_name: 'test-cloud',
        api_key: 'test-api-key',
        api_secret: 'test-api-secret-value',
        secure: true,
      });
    });
  });

  describe('createUploadAuthorization', () => {
    const input: CreateUploadAuthorizationInput = {
      folder: 'users/123/avatars',
      resourceType: 'image',
      allowedFormats: ['jpg', 'png', 'webp'],
      maxFileSizeBytes: 2 * 1024 * 1024,
    };

    it('returns signed authorization ticket', async () => {
      const auth = await adapter.createUploadAuthorization(input);

      expect(auth.provider).toBe('cloudinary');
      expect(auth.apiKey).toBe('test-api-key');
      expect(auth.folder).toBe('users/123/avatars');
      expect(auth.uploadUrl).toBe('https://api.cloudinary.com/v1_1/test-cloud/image/upload');
      expect(auth.signature).toBe('mock-signature-hash');
      expect(auth.allowedFormats).toEqual(['jpg', 'png', 'webp']);
      expect(auth.maxFileSizeBytes).toBe(2097152);
      expect(auth.timestamp).toBeGreaterThan(0);
      expect(cloudinary.utils.api_sign_request).toHaveBeenCalledWith(
        expect.objectContaining({
          folder: 'users/123/avatars',
          allowed_formats: 'jpg,png,webp',
          max_file_size: 2097152,
        }),
        'test-api-secret-value',
      );
    });
  });

  describe('getFile', () => {
    it('fetches and normalizes file metadata', async () => {
      jest.spyOn(cloudinary.api, 'resource').mockResolvedValue({
        public_id: 'users/123/avatars/pic',
        resource_type: 'image',
        format: 'png',
        bytes: 12345,
        secure_url: 'https://res.cloudinary.com/test-cloud/image/upload/pic.png',
        created_at: '2026-11-26T12:00:00Z',
      } as any);

      const file = await adapter.getFile({
        publicId: 'users/123/avatars/pic',
        resourceType: 'image',
      });

      expect(file.publicId).toBe('users/123/avatars/pic');
      expect(file.resourceType).toBe('image');
      expect(file.format).toBe('png');
      expect(file.bytes).toBe(12345);
      expect(file.secureUrl).toBe('https://res.cloudinary.com/test-cloud/image/upload/pic.png');
      expect(file.createdAt).toEqual(new Date('2026-11-26T12:00:00Z'));
    });

    it('maps 404 to ASSET_NOT_FOUND', async () => {
      jest.spyOn(cloudinary.api, 'resource').mockRejectedValue({
        http_code: 404,
        message: 'Resource not found',
      });

      await expect(
        adapter.getFile({ publicId: 'missing', resourceType: 'image' }),
      ).rejects.toThrow(
        expect.objectContaining({
          code: 'ASSET_NOT_FOUND',
        }),
      );
    });

    it('maps 401 to UNAUTHORIZED', async () => {
      jest.spyOn(cloudinary.api, 'resource').mockRejectedValue({
        http_code: 401,
        message: 'Invalid signature',
      });

      await expect(
        adapter.getFile({ publicId: 'restricted', resourceType: 'image' }),
      ).rejects.toThrow(
        expect.objectContaining({
          code: 'UNAUTHORIZED',
        }),
      );
    });

    it('maps 429 to RATE_LIMITED', async () => {
      jest.spyOn(cloudinary.api, 'resource').mockRejectedValue({
        http_code: 429,
        message: 'Too many requests',
      });

      await expect(
        adapter.getFile({ publicId: 'rate_limited', resourceType: 'image' }),
      ).rejects.toThrow(
        expect.objectContaining({
          code: 'RATE_LIMITED',
        }),
      );
    });
  });

  describe('deleteFile', () => {
    it('deletes file successfully when result is ok', async () => {
      jest.spyOn(cloudinary.uploader, 'destroy').mockResolvedValue({
        result: 'ok',
      } as any);

      await expect(
        adapter.deleteFile({ publicId: 'users/123/avatars/pic', resourceType: 'image' }),
      ).resolves.toBeUndefined();

      expect(cloudinary.uploader.destroy).toHaveBeenCalledWith('users/123/avatars/pic', {
        resource_type: 'image',
        invalidate: true,
      });
    });

    it('treats not found result as an idempotent success', async () => {
      jest.spyOn(cloudinary.uploader, 'destroy').mockResolvedValue({
        result: 'not found',
      } as any);

      await expect(
        adapter.deleteFile({ publicId: 'users/123/avatars/pic', resourceType: 'image' }),
      ).resolves.toBeUndefined();
    });

    it('treats 404 rejection as idempotent success', async () => {
      jest.spyOn(cloudinary.uploader, 'destroy').mockRejectedValue({
        http_code: 404,
        message: 'Resource not found',
      });

      await expect(
        adapter.deleteFile({ publicId: 'users/123/avatars/pic', resourceType: 'image' }),
      ).resolves.toBeUndefined();
    });

    it('throws error when delete fails', async () => {
      jest.spyOn(cloudinary.uploader, 'destroy').mockResolvedValue({
        result: 'error',
      } as any);

      await expect(
        adapter.deleteFile({ publicId: 'users/123/avatars/pic', resourceType: 'image' }),
      ).rejects.toThrow(StorageProviderError);
    });
  });
});
