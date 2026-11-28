import type {
  CreateUploadAuthorizationInput,
  DeleteStoredFileInput,
  GetStoredFileInput,
  StoredFile,
  UploadAuthorization,
} from '../types/storage.types';

export interface FileStorage {
  createUploadAuthorization(
    input: CreateUploadAuthorizationInput,
  ): Promise<UploadAuthorization>;

  getFile(input: GetStoredFileInput): Promise<StoredFile>;

  deleteFile(input: DeleteStoredFileInput): Promise<void>;
}
