import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
  UseGuards,
} from '@nestjs/common';
import { SupportProvidersService } from './support-providers.service';
import { CreateSupportProviderDto } from './dto/create-support-provider.dto';
import { UpdateSupportProviderDto } from './dto/update-support-provider.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Support Providers Management')
@ApiBearerAuth()
@Controller('v1/support-providers')
@UseGuards(JwtAuthGuard)
export class SupportProvidersController {
  constructor(
    private readonly supportProvidersService: SupportProvidersService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new support provider (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Support provider created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(
    @Request() req,
    @Body() createSupportProviderDto: CreateSupportProviderDto,
  ) {
    return this.supportProvidersService.create(createSupportProviderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all support providers' })
  @ApiResponse({ status: 200, description: 'List of support providers' })
  findAll() {
    return this.supportProvidersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a support provider by ID' })
  @ApiResponse({ status: 200, description: 'Support provider details' })
  @ApiResponse({ status: 404, description: 'Support provider not found' })
  findOne(@Param('id') id: string) {
    return this.supportProvidersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a support provider by ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Support provider updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Support provider not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateSupportProviderDto: UpdateSupportProviderDto,
  ) {
    return this.supportProvidersService.update(id, updateSupportProviderDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a support provider by ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Support provider deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Support provider not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.supportProvidersService.remove(id);
  }
}
