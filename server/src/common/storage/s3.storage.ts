import type { Readable } from 'node:stream';
import type { IStorageProvider, UploadResult } from './storage.interface.js';
import { logger } from '../logging/index.js';

/**
 * S3-compatible storage provider.
 *
 * This is architecture-ready. To activate:
 * 1. Install: npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
 * 2. Uncomment the implementation below
 * 3. Set S3_* environment variables
 *
 * Supports AWS S3, MinIO, DigitalOcean Spaces, Cloudflare R2, etc.
 */
export class S3StorageProvider implements IStorageProvider {
  constructor() {
    logger.info('S3 storage provider initialized (stub mode)');
  }

  async upload(
    key: string,
    _data: Buffer | Readable,
    mimeType: string,
  ): Promise<UploadResult> {
    // TODO: Implement with @aws-sdk/client-s3 PutObjectCommand
    logger.warn('S3 upload called but not implemented', { key, mimeType });
    throw new Error(
      'S3 storage is not yet configured. Install @aws-sdk/client-s3 and set S3_* env vars.',
    );
  }

  async download(key: string): Promise<Buffer> {
    // TODO: Implement with @aws-sdk/client-s3 GetObjectCommand
    logger.warn('S3 download called but not implemented', { key });
    throw new Error('S3 storage is not yet configured.');
  }

  async delete(key: string): Promise<void> {
    // TODO: Implement with @aws-sdk/client-s3 DeleteObjectCommand
    logger.warn('S3 delete called but not implemented', { key });
    throw new Error('S3 storage is not yet configured.');
  }

  async getSignedUrl(key: string, _expiresInSeconds: number = 3600): Promise<string> {
    // TODO: Implement with @aws-sdk/s3-request-presigner
    logger.warn('S3 getSignedUrl called but not implemented', { key });
    throw new Error('S3 storage is not yet configured.');
  }

  async exists(key: string): Promise<boolean> {
    // TODO: Implement with @aws-sdk/client-s3 HeadObjectCommand
    logger.warn('S3 exists called but not implemented', { key });
    return false;
  }
}
