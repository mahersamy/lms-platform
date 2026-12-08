import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { STRATEGY } from '../strategies/strategy-names';

@Injectable()
export class JwtAuthGuard extends AuthGuard(STRATEGY.JWT) {}
