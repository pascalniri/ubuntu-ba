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
import { FrequenciesService } from './frequencies.service';
import { CreateFrequencyDto } from './dto/create-frequency.dto';
import { UpdateFrequencyDto } from './dto/update-frequency.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Frequencies Management')
@ApiBearerAuth()
@Controller('v1/frequencies')
@UseGuards(JwtAuthGuard)
export class FrequenciesController {
  constructor(private readonly frequenciesService: FrequenciesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new frequency (Admin only)' })
  @ApiResponse({ status: 201, description: 'Frequency created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(@Request() req, @Body() createFrequencyDto: CreateFrequencyDto) {
    return this.frequenciesService.create(createFrequencyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all frequencies' })
  @ApiResponse({ status: 200, description: 'List of frequencies' })
  findAll() {
    return this.frequenciesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a frequency by ID' })
  @ApiResponse({ status: 200, description: 'Frequency details' })
  @ApiResponse({ status: 404, description: 'Frequency not found' })
  findOne(@Param('id') id: string) {
    return this.frequenciesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a frequency by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Frequency updated successfully' })
  @ApiResponse({ status: 404, description: 'Frequency not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateFrequencyDto: UpdateFrequencyDto,
  ) {
    return this.frequenciesService.update(id, updateFrequencyDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a frequency by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Frequency deleted successfully' })
  @ApiResponse({ status: 404, description: 'Frequency not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.frequenciesService.remove(id);
  }
}
