import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import type { LoginUserOutput } from '../../application/use-cases/login-user/login-user.output';
import { LoginUserUseCase } from '../../application/use-cases/login-user/login-user.use-case';
import { STRATEGY } from '../auth/strategy-names';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, STRATEGY.LOCAL) {
  constructor(private readonly loginUserUseCase: LoginUserUseCase) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  validate(email: string, password: string): Promise<LoginUserOutput> {
    return this.loginUserUseCase.execute({ email, password });
  }
}
