import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { RefreshTokenInput } from '../../application/use-cases/refresh-token/refresh-token.input';

export const CurrentRefresh = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RefreshTokenInput =>
    ctx.switchToHttp().getRequest<{ user: RefreshTokenInput }>().user,
);


