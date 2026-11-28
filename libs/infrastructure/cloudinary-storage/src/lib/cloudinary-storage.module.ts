import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@lms/infra-config';
import { FILE_STORAGE } from '@lms/shared-storage';
import { CloudinaryStorageAdapter } from './adapters/cloudinary-storage.adapter';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    CloudinaryStorageAdapter,
    {
      provide: FILE_STORAGE,
      useClass: CloudinaryStorageAdapter,
    },
  ],
  exports: [FILE_STORAGE, CloudinaryStorageAdapter],
})
export class CloudinaryStorageModule {}
