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
import { SymptomsService } from './symptoms.service';
import { CreateSymptomDto } from './dto/create-symptom.dto';
import { UpdateSymptomDto } from './dto/update-symptom.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Symptoms Management')
@ApiBearerAuth()
@Controller('v1/symptoms')
@UseGuards(JwtAuthGuard)
export class SymptomsController {
  constructor(private readonly symptomsService: SymptomsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new symptom' })
  @ApiResponse({ status: 201, description: 'Symptom successfully created.' })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(@Body() createSymptomDto: CreateSymptomDto) {
    return this.symptomsService.create(createSymptomDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all symptoms' })
  @ApiResponse({ status: 200, description: 'Return all symptoms.' })
  findAll() {
    return this.symptomsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a symptom by id' })
  @ApiResponse({ status: 200, description: 'Return the symptom.' })
  @ApiResponse({ status: 404, description: 'Symptom not found.' })
  findOne(@Param('id') id: string) {
    return this.symptomsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a symptom' })
  @ApiResponse({ status: 200, description: 'Symptom successfully updated.' })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Symptom not found.' })
  update(@Param('id') id: string, @Body() updateSymptomDto: UpdateSymptomDto) {
    return this.symptomsService.update(id, updateSymptomDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a symptom' })
  @ApiResponse({ status: 200, description: 'Symptom successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Symptom not found.' })
  remove(@Param('id') id: string) {
    return this.symptomsService.remove(id);
  }
}
