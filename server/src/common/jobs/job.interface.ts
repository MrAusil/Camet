export interface IJob {
  name: string;
  schedule?: string; // Cron expression
  handle(): Promise<void>;
}

/**
 * Job runner architecture.
 * When ready to add background jobs:
 * 1. Install BullMQ: npm install bullmq
 * 2. Create job classes implementing IJob
 * 3. Register them with a BullMQ queue
 * 4. Use the Redis connection for the queue backend
 */
