import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, JwtAuthGuard } from '@lms/infra-http';
import type { AuthenticatedPrincipal } from '@lms/shared-kernel';
import { CreateAcademyUseCase } from '../application/use-cases/create-academy/create-academy.use-case';
import { CreateAcademyResponseDto } from './dtos/academy.response.dto';
import { CreateAcademyRequestDto } from './dtos/create-academy.request.dto';

@ApiTags('Academies')
@Controller('academies')
export class AcademyController {
  constructor(private readonly createAcademyUseCase: CreateAcademyUseCase) {}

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
}
