import { Email } from './email.value-object';
import { InvalidEmailError } from '../../errors/invalid-email.error';

describe('Email Value Object', () => {
  it('creates a valid email and normalizes it to lowercase with whitespace trimmed', () => {
    const raw = '  Maher.Samy@LearnHub.com  ';
    const email = Email.create(raw);

    expect(email.value).toBe('maher.samy@learnhub.com');
    expect(email.toString()).toBe('maher.samy@learnhub.com');
  });

  it('evaluates equality based on the normalized value', () => {
    const email1 = Email.create('user@example.com');
    const email2 = Email.create('  USER@example.COM  ');
    const email3 = Email.create('other@example.com');

    expect(email1.equals(email2)).toBe(true);
    expect(email1.equals(email3)).toBe(false);
  });

  it('throws InvalidEmailError for invalid formats', () => {
    const invalidInputs = [
      '',
      '   ',
      'plainaddress',
      '@missinglocal.com',
      'missingdomain@',
      'missingdot@domain',
      'spaces in@domain.com',
      null as any,
      undefined as any,
    ];

    for (const input of invalidInputs) {
      expect(() => Email.create(input)).toThrow(InvalidEmailError);
    }
  });

  it('throws InvalidEmailError when email exceeds maximum length', () => {
    const localPart = 'a'.repeat(250);
    const longEmail = `${localPart}@example.com`; // > 255 chars

    expect(() => Email.create(longEmail)).toThrow(InvalidEmailError);
  });
});
