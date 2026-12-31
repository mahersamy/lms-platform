import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  HttpClient,
  HttpResponseError,
  InjectHttpClient,
} from '@nestjs/http-client';
import { APP_CONFIG, type AppConfig } from '@lms/infra-config';
import {
  assertValidEmailMessage,
  type EmailMessage,
  type EmailSender,
} from '@lms/shared-email';
import { EmailDeliveryError } from '../errors/email-delivery.error';

export const RESEND_HTTP_CLIENT = 'resend';

@Injectable()
export class ResendEmailSenderAdapter implements EmailSender {
  private readonly logger = new Logger(ResendEmailSenderAdapter.name);
  private readonly from: string;
  private readonly apiKey?: string;

  constructor(
    @Inject(APP_CONFIG) config: AppConfig,
    @InjectHttpClient(RESEND_HTTP_CLIENT) private readonly http: HttpClient,
  ) {
    this.from = config.email.from;
    this.apiKey = config.email.apiKey;
  }

  async send(message: EmailMessage): Promise<void> {
    assertValidEmailMessage(message);

    if (!this.apiKey) {
      this.logger.error('Email delivery aborted: provider API key is missing');
      throw new EmailDeliveryError('Email delivery is not configured');
    }

    const recipientDomain = extractDomain(message.to);

    try {
      await this.http.post('/emails', {
        json: {
          from: this.from,
          to: [message.to],
          subject: message.subject,
          ...(message.text !== undefined ? { text: message.text } : {}),
          ...(message.html !== undefined ? { html: message.html } : {}),
        },
      });
    } catch (error) {
      if (error instanceof HttpResponseError) {
        this.logger.error(
          `Resend email delivery rejected with status ${error.status} (domain=${recipientDomain})`,
        );
        throw new EmailDeliveryError();
      }

      this.logger.error(
        `Resend email transport error (provider=resend domain=${recipientDomain})`,
      );
      throw new EmailDeliveryError();
    }
  }
}

function extractDomain(email: string): string {
  const atIndex = email.lastIndexOf('@');
  return atIndex >= 0 && atIndex < email.length - 1
    ? email.slice(atIndex + 1).toLowerCase()
    : 'unknown';
}
