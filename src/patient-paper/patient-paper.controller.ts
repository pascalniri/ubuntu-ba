// src/patient-paper/patient-paper.controller.ts

import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
  HttpCode,
  HttpStatus,
  Req,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiQuery,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { IdType, Gender } from '@prisma/client';
import { PatientPaperService } from './patient-paper.service';
import { CreatePaperPatientDto } from './dto/create-patient.dto';
import { FindAllPatientPaperDto } from './dto/find-all-patient-paper.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('PatientPaper')
@ApiBearerAuth()
@Controller('v1/paper-based-patients')
@UseGuards(JwtAuthGuard)
export class PatientPaperController {
  constructor(private readonly patientPaperService: PatientPaperService) {}

  // ...existing code...

  @Get()
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'firstname', required: false })
  @ApiQuery({ name: 'lastname', required: false })
  @ApiQuery({ name: 'ubuntuHealthId', required: false })
  @ApiQuery({ name: 'idType', required: false, enum: IdType })
  @ApiQuery({ name: 'idNumber', required: false })
  @ApiQuery({ name: 'passportNumber', required: false })
  @ApiQuery({ name: 'refugeeNumber', required: false })
  @ApiQuery({ name: 'gender', required: false, enum: Gender })
  @ApiQuery({ name: 'nationality', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  findAll(@Req() req: any, @Query() query: FindAllPatientPaperDto) {
    const { page = 1, limit = 10, ...filters } = query;
    return this.patientPaperService.findAll(
      req.user,
      Number(page),
      Number(limit),
      filters,
    );
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.patientPaperService.findOne(id, req.user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Req() req: any) {
    await this.patientPaperService.remove(id, req.user);
  }
  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createPatientDto: CreatePaperPatientDto, @Req() req: any) {
    return this.patientPaperService.create(createPatientDto, req.user);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  @ApiOperation({ summary: 'Update a paper-based patient' })
  @ApiResponse({ status: 200, description: 'Patient successfully updated.' })
  @ApiResponse({
    status: 404,
    description: 'Patient not found or access denied.',
  })
  update(
    @Param('id') id: string,
    @Body() updatePatientDto: Partial<CreatePaperPatientDto>,
    @Req() req: any,
  ) {
    return this.patientPaperService.update(id, updatePatientDto, req.user);
  }
}
