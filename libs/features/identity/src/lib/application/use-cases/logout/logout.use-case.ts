import { Inject, Injectable } from '@nestjs/common';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../ports/session.repository';
import type { LogoutInput } from './logout.input';

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(input: LogoutInput): Promise<void> {
    await this.sessionRepository.revokeById(input.sessionId, new Date());
  }
}
