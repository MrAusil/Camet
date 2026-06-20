import type { Readable } from 'node:stream';

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  mimeType: string;
}

export interface IStorageProvider {
  upload(
    key: string,
    data: Buffer | Readable,
    mimeType: string,
  ): Promise<UploadResult>;

  download(key: string): Promise<Buffer>;

  delete(key: string): Promise<void>;

  getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>;

  exists(key: string): Promise<boolean>;
}
