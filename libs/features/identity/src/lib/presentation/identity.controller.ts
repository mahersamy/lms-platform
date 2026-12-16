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
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, JwtAuthGuard } from '@lms/infra-http';
import type { AuthenticatedPrincipal } from '@lms/shared-kernel';
import { AccountDisabledError } from '../application/errors/account-disabled.error';
import { InvalidCredentialsError } from '../application/errors/invalid-credentials.error';
import { GetCurrentUserUseCase } from '../application/use-cases/get-current-user/get-current-user.use-case';
import { LoginSessionUseCase } from '../application/use-cases/login-session/login-session.use-case';
import type { LoginUserOutput } from '../application/use-cases/login-user/login-user.output';
import { LogoutUseCase } from '../application/use-cases/logout/logout.use-case';
import { RefreshTokenUseCase } from '../application/use-cases/refresh-token/refresh-token.use-case';
import { RegisterUserUseCase } from '../application/use-cases/register-user/register-user.use-case';
import { InvalidSessionError } from '../domain';
import {
  CurrentRefresh,
} from './decorators/current-user.decorator';
import {
  AuthenticatedUserResponseDto,
  LoginResponseDto,
  RegisterResponseDto,
} from './dtos/auth-response.dto';
import { LoginRequestDto } from './dtos/login-request.dto';
import { RegisterRequestDto } from './dtos/register-request.dto';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import {
  RefreshCookieService,
  type CookieResponse,
} from './services/refresh-cookie.service';
import type { RefreshTokenInput } from '../application/use-cases/refresh-token/refresh-token.input';

@ApiTags('Identity')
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

  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: RegisterResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request payload' })
  @ApiResponse({ status: 409, description: 'Email is already in use' })
  @ApiResponse({ status: 429, description: 'Too many registration attempts' })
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

  @ApiOperation({ summary: 'Log in and create a session' })
  @ApiResponse({
    status: 200,
    description: 'Login successful; refresh cookie is set',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials or account is not allowed to log in',
  })
  @ApiResponse({ status: 403, description: 'Account is suspended or deactivated' })
  @ApiResponse({ status: 429, description: 'Too many login attempts' })
  @Post('login')
  @UseGuards(LocalAuthGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() _dto: LoginRequestDto,
    @CurrentUser() user: LoginUserOutput,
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

  @ApiOperation({ summary: 'Refresh the access token' })
  @ApiCookieAuth('refresh-token')
  @ApiResponse({
    status: 200,
    description: 'Tokens refreshed successfully',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token is invalid, expired, or revoked',
  })
  @ApiResponse({ status: 403, description: 'Account is suspended or deactivated' })
  @ApiResponse({ status: 429, description: 'Too many refresh attempts' })
  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async refresh(
    @CurrentRefresh() principal: RefreshTokenInput,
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

  @ApiOperation({ summary: 'Log out and revoke the current session' })
  @ApiCookieAuth('refresh-token')
  @ApiResponse({
    status: 204,
    description: 'Session revoked and refresh cookie cleared',
  })
  @ApiResponse({ status: 401, description: 'Refresh token is invalid or missing' })
  @Post('logout')
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @CurrentRefresh() principal: RefreshTokenInput,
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

  @ApiOperation({ summary: 'Get the current authenticated user' })
  @ApiBearerAuth('access-token')
  @ApiResponse({
    status: 200,
    description: 'Current user returned successfully',
    type: AuthenticatedUserResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Access token is missing or invalid' })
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
