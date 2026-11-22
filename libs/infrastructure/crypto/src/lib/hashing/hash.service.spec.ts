import { HashService } from './hash.service';

describe('HashService', () => {
  let service: HashService;

  beforeEach(() => {
    service = new HashService();
  });

  it('produces known SHA-256 digest for input', () => {
    // SHA-256 of "hello world" is b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
    const digest = service.sha256('hello world');
    expect(digest).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
  });

  it('is completely deterministic across repeated calls', () => {
    const input = 'arbitrary-content-to-fingerprint';
    const first = service.sha256(input);
    const second = service.sha256(input);

    expect(first).toBe(second);
  });

  it('accepts Buffer input and produces matching digest', () => {
    const fromString = service.sha256('test-buffer');
    const fromBuffer = service.sha256(Buffer.from('test-buffer'));

    expect(fromBuffer).toBe(fromString);
  });
});
