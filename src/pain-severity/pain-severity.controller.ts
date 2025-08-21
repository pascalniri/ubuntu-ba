import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { PainSeverityService } from './pain-severity.service';
import { CreatePainSeverityDto } from './dto/create-pain-severity.dto';
import { UpdatePainSeverityDto } from './dto/update-pain-severity.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Pain Severity Management')
@ApiBearerAuth()
@Controller('v1/pain-severity')
@UseGuards(JwtAuthGuard)
export class PainSeverityController {
  constructor(private readonly painSeverityService: PainSeverityService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new pain severity level' })
  @ApiResponse({
    status: 201,
    description: 'Pain severity level successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(@Body() createPainSeverityDto: CreatePainSeverityDto) {
    return this.painSeverityService.create(createPainSeverityDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all pain severity levels' })
  @ApiResponse({ status: 200, description: 'Return all pain severity levels.' })
  findAll() {
    return this.painSeverityService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a pain severity level by id' })
  @ApiResponse({ status: 200, description: 'Return the pain severity level.' })
  @ApiResponse({ status: 404, description: 'Pain severity level not found.' })
  findOne(@Param('id') id: string) {
    return this.painSeverityService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a pain severity level' })
  @ApiResponse({
    status: 200,
    description: 'Pain severity level successfully updated.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Pain severity level not found.' })
  update(
    @Param('id') id: string,
    @Body() updatePainSeverityDto: UpdatePainSeverityDto,
  ) {
    return this.painSeverityService.update(id, updatePainSeverityDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a pain severity level' })
  @ApiResponse({
    status: 200,
    description: 'Pain severity level successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Pain severity level not found.' })
  remove(@Param('id') id: string) {
    return this.painSeverityService.remove(id);
  }
}
