import { prisma } from './prisma.service.js';
import { logger } from '../logging/index.js';
import { DatabaseError } from '../errors/index.js';

type TransactionCallback<T> = (
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
) => Promise<T>;

export class TransactionHelper {
  static async execute<T>(
    callback: TransactionCallback<T>,
    maxRetries: number = 3,
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await prisma.$transaction(async (tx) => {
          return callback(tx);
        });
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Check if error is retryable (serialization failure, deadlock)
        const errorMessage = lastError.message.toLowerCase();
        const isRetryable =
          errorMessage.includes('deadlock') ||
          errorMessage.includes('serialization') ||
          errorMessage.includes('could not serialize');

        if (isRetryable && attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 100; // Exponential backoff
          logger.warn(`Transaction retry ${attempt}/${maxRetries}`, {
            error: lastError.message,
            delay: `${delay}ms`,
          });
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        break;
      }
    }

    logger.error('Transaction failed after retries', {
      error: lastError?.message,
      maxRetries,
    });
    throw new DatabaseError(lastError?.message ?? 'Transaction failed');
  }
}
