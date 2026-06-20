export interface INotificationProvider {
  send(to: string, subject: string, body: string): Promise<void>;
  sendBulk(recipients: string[], subject: string, body: string): Promise<void>;
}

export type NotificationChannel = 'email' | 'push' | 'in_app';
