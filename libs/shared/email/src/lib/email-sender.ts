import type { EmailMessage } from './email-message';

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

