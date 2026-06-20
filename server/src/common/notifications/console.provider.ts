import type { INotificationProvider } from './notification.interface.js';
import { logger } from '../logging/index.js';

/**
 * Console-based notification provider for development.
 * Replace with real email/push provider in production.
 */
export class ConsoleNotificationProvider implements INotificationProvider {
  async send(to: string, subject: string, body: string): Promise<void> {
    logger.info(`📧 [DEV NOTIFICATION]`, {
      to,
      subject,
      body: body.slice(0, 200),
    });
  }

  async sendBulk(recipients: string[], subject: string, body: string): Promise<void> {
    logger.info(`📧 [DEV BULK NOTIFICATION]`, {
      recipients: recipients.length,
      subject,
      body: body.slice(0, 200),
    });
  }
}
