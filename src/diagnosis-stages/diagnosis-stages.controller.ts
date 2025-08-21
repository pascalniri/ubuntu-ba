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
import { DiagnosisStagesService } from './diagnosis-stages.service';
import { CreateDiagnosisStageDto } from './dto/create-diagnosis-stage.dto';
import { UpdateDiagnosisStageDto } from './dto/update-diagnosis-stage.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Diagnosis Stages Management')
@ApiBearerAuth()
@Controller('v1/diagnosis-stages')
@UseGuards(JwtAuthGuard)
export class DiagnosisStagesController {
  constructor(
    private readonly diagnosisStagesService: DiagnosisStagesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new diagnosis stage' })
  @ApiResponse({
    status: 201,
    description: 'Diagnosis stage successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(@Body() createDiagnosisStageDto: CreateDiagnosisStageDto) {
    return this.diagnosisStagesService.create(createDiagnosisStageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all diagnosis stages' })
  @ApiResponse({ status: 200, description: 'Return all diagnosis stages.' })
  findAll() {
    return this.diagnosisStagesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a diagnosis stage by id' })
  @ApiResponse({ status: 200, description: 'Return the diagnosis stage.' })
  @ApiResponse({ status: 404, description: 'Diagnosis stage not found.' })
  findOne(@Param('id') id: string) {
    return this.diagnosisStagesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a diagnosis stage' })
  @ApiResponse({
    status: 200,
    description: 'Diagnosis stage successfully updated.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Diagnosis stage not found.' })
  update(
    @Param('id') id: string,
    @Body() updateDiagnosisStageDto: UpdateDiagnosisStageDto,
  ) {
    return this.diagnosisStagesService.update(id, updateDiagnosisStageDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a diagnosis stage' })
  @ApiResponse({
    status: 200,
    description: 'Diagnosis stage successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Diagnosis stage not found.' })
  remove(@Param('id') id: string) {
    return this.diagnosisStagesService.remove(id);
  }
}
