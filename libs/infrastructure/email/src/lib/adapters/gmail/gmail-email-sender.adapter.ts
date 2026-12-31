import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
} from '@nestjs/common';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';
import {
  assertValidEmailMessage,
  type EmailMessage,
  type EmailSender,
} from '@lms/shared-email';
import nodemailer, { type Transporter } from 'nodemailer';
import { EmailDeliveryError } from '../../errors/email-delivery.error';

const SMTP_TIMEOUT_MS = 10_000;

@Injectable()
export class GmailEmailSenderAdapter
  implements EmailSender, OnModuleDestroy
{
  private readonly logger = new Logger(GmailEmailSenderAdapter.name);
  private readonly from: string;
  private readonly transporter: Transporter | null;

  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    this.from = config.email.from;

    const { gmailUser, gmailAppPassword } = config.email;
    if (!gmailUser || !gmailAppPassword) {
      this.transporter = null;
      return;
    }

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
      connectionTimeout: SMTP_TIMEOUT_MS,
      greetingTimeout: SMTP_TIMEOUT_MS,
      socketTimeout: SMTP_TIMEOUT_MS,
    });
  }

  async send(message: EmailMessage): Promise<void> {
    assertValidEmailMessage(message);

    if (!this.transporter) {
      this.logger.error('Gmail delivery aborted: credentials not configured');
      throw new EmailDeliveryError('Email delivery is not configured');
    }

    const recipientDomain = extractDomain(message.to);

    try {
      await this.transporter.sendMail({
        from: this.from,
        to: message.to,
        subject: message.subject,
        ...(message.text !== undefined ? { text: message.text } : {}),
        ...(message.html !== undefined ? { html: message.html } : {}),
      });
    } catch {
      this.logger.error(
        `Gmail email transport failed (provider=gmail domain=${recipientDomain})`,
      );
      throw new EmailDeliveryError();
    }
  }

  onModuleDestroy(): void {
    this.transporter?.close();
  }
}

function extractDomain(email: string): string {
  const atIndex = email.lastIndexOf('@');
  return atIndex >= 0 && atIndex < email.length - 1
    ? email.slice(atIndex + 1).toLowerCase()
    : 'unknown';
}
