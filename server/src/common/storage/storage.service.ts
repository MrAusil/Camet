import { env } from '../config/index.js';
import type { IStorageProvider } from './storage.interface.js';
import { LocalStorageProvider } from './local.storage.js';
import { S3StorageProvider } from './s3.storage.js';
import { logger } from '../logging/index.js';

export class StorageService {
  private static instance: StorageService;
  private provider: IStorageProvider;

  private constructor() {
    switch (env.STORAGE_PROVIDER) {
      case 's3':
        this.provider = new S3StorageProvider();
        break;
      case 'local':
      default:
        this.provider = new LocalStorageProvider();
        break;
    }
    logger.info(`Storage provider initialized: ${env.STORAGE_PROVIDER}`);
  }

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  getProvider(): IStorageProvider {
    return this.provider;
  }
}
