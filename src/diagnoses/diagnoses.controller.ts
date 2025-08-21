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
import { DiagnosesService } from './diagnoses.service';
import { CreateDiagnosisDto } from './dto/create-diagnosis.dto';
import { UpdateDiagnosisDto } from './dto/update-diagnosis.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Diagnoses Management')
@ApiBearerAuth()
@Controller('v1/diagnoses')
@UseGuards(JwtAuthGuard)
export class DiagnosesController {
  constructor(private readonly diagnosesService: DiagnosesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new diagnosis (Admin only)' })
  @ApiResponse({ status: 201, description: 'Diagnosis created successfully' })
  create(@Request() req, @Body() createDiagnosisDto: CreateDiagnosisDto) {
    return this.diagnosesService.create(createDiagnosisDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all diagnoses' })
  @ApiResponse({ status: 200, description: 'List of diagnoses' })
  findAll() {
    return this.diagnosesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a diagnosis by ID' })
  @ApiResponse({ status: 200, description: 'Diagnosis details' })
  @ApiResponse({ status: 404, description: 'Diagnosis not found' })
  findOne(@Param('id') id: string) {
    return this.diagnosesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a diagnosis by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Diagnosis updated successfully' })
  @ApiResponse({ status: 404, description: 'Diagnosis not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDiagnosisDto: UpdateDiagnosisDto,
  ) {
    return this.diagnosesService.update(id, updateDiagnosisDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a diagnosis by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Diagnosis deleted successfully' })
  @ApiResponse({ status: 404, description: 'Diagnosis not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.diagnosesService.remove(id);
  }
}
