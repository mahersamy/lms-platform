export interface EmailMessage {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export function assertValidEmailMessage(message: EmailMessage): void {
  if (!message.to || message.to.trim().length === 0) {
    throw new Error('EmailMessage.to must not be empty');
  }

  if (!message.subject || message.subject.trim().length === 0) {
    throw new Error('EmailMessage.subject must not be empty');
  }

  const hasText =
    typeof message.text === 'string' && message.text.trim().length > 0;
  const hasHtml =
    typeof message.html === 'string' && message.html.trim().length > 0;

  if (!hasText && !hasHtml) {
    throw new Error('EmailMessage must supply at least one of text or html');
  }
}
