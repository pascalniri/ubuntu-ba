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
import { TerminalSymptomsService } from './terminal-symptoms.service';
import { CreateTerminalSymptomDto } from './dto/create-terminal-symptom.dto';
import { UpdateTerminalSymptomDto } from './dto/update-terminal-symptom.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Terminal Symptoms Management')
@ApiBearerAuth()
@Controller('v1/terminal-symptoms')
@UseGuards(JwtAuthGuard)
export class TerminalSymptomsController {
  constructor(
    private readonly terminalSymptomsService: TerminalSymptomsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new terminal symptom' })
  @ApiResponse({
    status: 201,
    description: 'Terminal symptom successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(@Body() createTerminalSymptomDto: CreateTerminalSymptomDto) {
    return this.terminalSymptomsService.create(createTerminalSymptomDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all terminal symptoms' })
  @ApiResponse({ status: 200, description: 'Return all terminal symptoms.' })
  findAll() {
    return this.terminalSymptomsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a terminal symptom by id' })
  @ApiResponse({ status: 200, description: 'Return the terminal symptom.' })
  @ApiResponse({ status: 404, description: 'Terminal symptom not found.' })
  findOne(@Param('id') id: string) {
    return this.terminalSymptomsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a terminal symptom' })
  @ApiResponse({
    status: 200,
    description: 'Terminal symptom successfully updated.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Terminal symptom not found.' })
  update(
    @Param('id') id: string,
    @Body() updateTerminalSymptomDto: UpdateTerminalSymptomDto,
  ) {
    return this.terminalSymptomsService.update(id, updateTerminalSymptomDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a terminal symptom' })
  @ApiResponse({
    status: 200,
    description: 'Terminal symptom successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Terminal symptom not found.' })
  remove(@Param('id') id: string) {
    return this.terminalSymptomsService.remove(id);
  }
}
