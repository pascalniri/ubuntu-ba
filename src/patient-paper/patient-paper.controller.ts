// src/patient-paper/patient-paper.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PatientPaperService } from './patient-paper.service';
import { CreatePatientDto } from './dto/create-patient.dto';

@ApiTags('PatientPaper')
@Controller('v1/paper-based-patients')
export class PatientPaperController {
  constructor(private readonly patientPaperService: PatientPaperService) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientPaperService.create(createPatientDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll() {
    return this.patientPaperService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id') id: string) {
    return this.patientPaperService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.patientPaperService.remove(id);
  }
}
