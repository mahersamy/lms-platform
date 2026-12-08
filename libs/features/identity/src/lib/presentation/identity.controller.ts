import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AccountDisabledError } from '../application/errors/account-disabled.error';
import { InvalidCredentialsError } from '../application/errors/invalid-credentials.error';
import { GetCurrentUserUseCase } from '../application/use-cases/get-current-user/get-current-user.use-case';
import { LoginSessionUseCase } from '../application/use-cases/login-session/login-session.use-case';
import type { LoginUserOutput } from '../application/use-cases/login-user/login-user.output';
import { LogoutUseCase } from '../application/use-cases/logout/logout.use-case';
import { RefreshTokenUseCase } from '../application/use-cases/refresh-token/refresh-token.use-case';
import { RegisterUserUseCase } from '../application/use-cases/register-user/register-user.use-case';
import { InvalidSessionError } from '../domain';
import type {
  AuthenticatedPrincipal,
  RefreshPrincipal,
} from './principals';
import {
  CurrentLoginUser,
  CurrentRefresh,
  CurrentUser,
} from './decorators/current-user.decorator';
import {
  AuthenticatedUserResponseDto,
  LoginResponseDto,
  RegisterResponseDto,
} from './dtos/auth-response.dto';
import { LoginRequestDto } from './dtos/login-request.dto';
import { RegisterRequestDto } from './dtos/register-request.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import {
  RefreshCookieService,
  type CookieResponse,
} from './services/refresh-cookie.service';

@Controller('auth')
export class IdentityController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginSessionUseCase: LoginSessionUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly refreshCookieService: RefreshCookieService,
  ) { }

  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() dto: RegisterRequestDto,
  ): Promise<RegisterResponseDto> {
    const result = await this.registerUserUseCase.execute({
      email: dto.email,
      password: dto.password,
    });

    return RegisterResponseDto.fromOutput(result);
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() _dto: LoginRequestDto,
    @CurrentLoginUser() user: LoginUserOutput,
    @Res({ passthrough: true }) res: CookieResponse,
  ): Promise<LoginResponseDto> {
    const result = await this.loginSessionUseCase.createSessionForUser(user);

    this.refreshCookieService.setToken(
      res,
      result.refreshToken,
      result.refreshTokenExpiresAt,
    );

    return LoginResponseDto.fromSessionOutput(result);
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async refresh(
    @CurrentRefresh() principal: RefreshPrincipal,
    @Res({ passthrough: true }) res: CookieResponse,
  ): Promise<LoginResponseDto> {
    try {
      const result = await this.refreshTokenUseCase.execute({
        userId: principal.userId,
        sessionId: principal.sessionId,
        refreshToken: principal.refreshToken,
      });

      this.refreshCookieService.setToken(
        res,
        result.refreshToken,
        result.refreshTokenExpiresAt,
      );

      return LoginResponseDto.fromSessionOutput(result);
    } catch (error) {
      if (
        error instanceof InvalidSessionError ||
        error instanceof InvalidCredentialsError ||
        error instanceof AccountDisabledError
      ) {
        this.refreshCookieService.clearToken(res);
      }
      throw error;
    }
  }

  @Post('logout')
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @CurrentRefresh() principal: RefreshPrincipal,
    @Res({ passthrough: true }) res: CookieResponse,
  ): Promise<void> {
    try {
      await this.logoutUseCase.execute({
        sessionId: principal.sessionId,
      });
    } finally {
      this.refreshCookieService.clearToken(res);
    }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async me(
    @CurrentUser() principal: AuthenticatedPrincipal,
  ): Promise<AuthenticatedUserResponseDto> {
    const user = await this.getCurrentUserUseCase.execute({
      userId: principal.userId,
      sessionId: principal.sessionId,
    });

    return AuthenticatedUserResponseDto.fromOutput(user);
  }
}
