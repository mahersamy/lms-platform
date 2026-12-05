import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { STRATEGY } from '../auth/strategy-names';

@Injectable()
export class JwtRefreshGuard extends AuthGuard(STRATEGY.JWT_REFRESH) {}
