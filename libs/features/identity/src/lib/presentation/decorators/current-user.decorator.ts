import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { LoginUserOutput } from '../../application/use-cases/login-user/login-user.output';
import type {
  AuthenticatedPrincipal,
  RefreshPrincipal,
} from '../auth/principals';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedPrincipal =>
    ctx.switchToHttp().getRequest<{ user: AuthenticatedPrincipal }>().user,
);

export const CurrentRefresh = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RefreshPrincipal =>
    ctx.switchToHttp().getRequest<{ user: RefreshPrincipal }>().user,
);

export const CurrentLoginUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): LoginUserOutput =>
    ctx.switchToHttp().getRequest<{ user: LoginUserOutput }>().user,
);
