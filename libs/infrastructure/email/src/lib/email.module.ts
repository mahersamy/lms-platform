import { Module } from '@nestjs/common';
import { HttpClientModule } from '@nestjs/http-client';
import { APP_CONFIG, ConfigModule, type AppConfig } from '@lms/infra-config';
import { EMAIL_SENDER } from '@lms/shared-email';
import { GmailEmailSenderAdapter } from './adapters/gmail/gmail-email-sender.adapter';
import {
  RESEND_HTTP_CLIENT,
  ResendEmailSenderAdapter,
} from './adapters/resend-email-sender.adapter';

@Module({
  imports: [
    ConfigModule,
    HttpClientModule.registerAsync({
      name: RESEND_HTTP_CLIENT,
      imports: [ConfigModule],
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        baseUrl: 'https://api.resend.com',
        timeout: '10s',
        headers: config.email.apiKey
          ? { authorization: `Bearer ${config.email.apiKey}` }
          : {},
      }),
    }),
  ],
  providers: [
    ResendEmailSenderAdapter,
    GmailEmailSenderAdapter,
    {
      provide: EMAIL_SENDER,
      useFactory: (
        config: AppConfig,
        resendAdapter: ResendEmailSenderAdapter,
        gmailAdapter: GmailEmailSenderAdapter,
      ) =>
        config.email.provider === 'gmail' ? gmailAdapter : resendAdapter,
      inject: [APP_CONFIG, ResendEmailSenderAdapter, GmailEmailSenderAdapter],
    },
  ],
  exports: [EMAIL_SENDER],
})
export class EmailInfraModule {}
