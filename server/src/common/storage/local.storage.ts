import fs from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import type { IStorageProvider, UploadResult } from './storage.interface.js';
import { env } from '../config/index.js';
import { NotFoundError } from '../errors/index.js';

export class LocalStorageProvider implements IStorageProvider {
  private readonly basePath: string;

  constructor() {
    this.basePath = path.resolve(env.STORAGE_LOCAL_PATH);
  }

  async upload(
    key: string,
    data: Buffer | Readable,
    mimeType: string,
  ): Promise<UploadResult> {
    const filePath = path.join(this.basePath, key);
    const dir = path.dirname(filePath);

    await fs.mkdir(dir, { recursive: true });

    let buffer: Buffer;
    if (Buffer.isBuffer(data)) {
      buffer = data;
    } else {
      const chunks: Buffer[] = [];
      for await (const chunk of data) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as ArrayBuffer));
      }
      buffer = Buffer.concat(chunks);
    }

    await fs.writeFile(filePath, buffer);

    return {
      key,
      url: `${env.APP_URL}/uploads/${key}`,
      size: buffer.length,
      mimeType,
    };
  }

  async download(key: string): Promise<Buffer> {
    const filePath = path.join(this.basePath, key);
    try {
      return await fs.readFile(filePath);
    } catch {
      throw new NotFoundError('File', key);
    }
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.unlink(filePath);
    } catch {
      // File already deleted or doesn't exist — idempotent
    }
  }

  async getSignedUrl(key: string): Promise<string> {
    // Local storage doesn't support signed URLs — return direct path
    return `${env.APP_URL}/uploads/${key}`;
  }

  async exists(key: string): Promise<boolean> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }
}
