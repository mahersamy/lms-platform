import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, JwtAuthGuard } from '@lms/infra-http';
import type { AuthenticatedPrincipal } from '@lms/shared-kernel';
import { AcademyPermission } from '../application/authorization/academy-permission.enum';
import type { AcademyTenantContext } from '../application/tenant/academy-tenant-context';
import { CreateAcademyUseCase } from '../application/use-cases/create-academy/create-academy.use-case';
import { GetAcademyDetailsUseCase } from '../application/use-cases/get-academy-details/get-academy-details.use-case';
import {
  CurrentAcademyTenant,
  RequireAcademyPermission,
} from './decorators/academy-tenant.decorators';
import {
  AcademyDetailsResponseDto,
  CreateAcademyResponseDto,
} from './dtos/academy.response.dto';
import { CreateAcademyRequestDto } from './dtos/create-academy.request.dto';
import { AcademyPermissionGuard } from './guards/academy-permission.guard';
import { AcademyTenantGuard } from './guards/academy-tenant.guard';

@ApiTags('Academies')
@Controller('academies')
export class AcademyController {
  constructor(
    private readonly createAcademyUseCase: CreateAcademyUseCase,
    private readonly getAcademyDetailsUseCase: GetAcademyDetailsUseCase,
  ) {}

  @ApiOperation({ summary: 'Create a self-service academy' })
  @ApiBearerAuth('access-token')
  @ApiResponse({
    status: 201,
    description: 'Academy and initial owner membership created successfully',
    type: CreateAcademyResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request payload' })
  @ApiResponse({ status: 401, description: 'Access token is missing or invalid' })
  @ApiResponse({
    status: 403,
    description: 'User account is not eligible to create an academy',
  })
  @ApiResponse({ status: 409, description: 'Academy slug is already in use' })
  @ApiResponse({ status: 422, description: 'Invalid academy domain input' })
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() principal: AuthenticatedPrincipal,
    @Body() dto: CreateAcademyRequestDto,
  ): Promise<CreateAcademyResponseDto> {
    const result = await this.createAcademyUseCase.execute({
      userId: principal.userId,
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
      logo: dto.logo,
    });

    return CreateAcademyResponseDto.fromOutput(result);
  }

  @ApiOperation({ summary: 'Get active academy details for current member' })
  @ApiBearerAuth('access-token')
  @ApiParam({
    name: 'academySlug',
    description: 'Unique normalized academy slug',
    example: 'learnhub-engineering',
  })
  @ApiResponse({
    status: 200,
    description: 'Academy details and validated membership summary',
    type: AcademyDetailsResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Access token is missing or invalid' })
  @ApiResponse({
    status: 403,
    description:
      'Academy is not active, membership is not active, or permission denied',
  })
  @ApiResponse({ status: 404, description: 'Academy or membership not found' })
  @ApiResponse({ status: 422, description: 'Invalid academy slug format' })
  @Get(':academySlug')
  @UseGuards(JwtAuthGuard, AcademyTenantGuard, AcademyPermissionGuard)
  @RequireAcademyPermission(AcademyPermission.ACADEMY_VIEW)
  @HttpCode(HttpStatus.OK)
  async getBySlug(
    @CurrentAcademyTenant() tenant: AcademyTenantContext,
  ): Promise<AcademyDetailsResponseDto> {
    const result = await this.getAcademyDetailsUseCase.execute({ tenant });
    return AcademyDetailsResponseDto.fromOutput(result);
  }
}
