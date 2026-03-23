import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  Req,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { FindAllPatientsDto } from './dto/find-all-patients.dto';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitDto } from './dto/update-visit.dto';
import { CreatePatientEnrollmentDto } from './dto/create-patient-enrollment.dto';
import { CreatePalliativeCareDto } from './dto/create-palliative-care.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';

@ApiTags('Patients Management')
@ApiBearerAuth()
@Controller('v1/patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
  @Get('by-facility/:facilityId')
  @ApiOperation({
    summary: 'Get all patients for a specific facility (by facilityId)',
  })
  @ApiResponse({
    status: 200,
    description: 'Return all patients for the given facility.',
  })
  async getPatientsByFacility(
    @Param('facilityId') facilityId: string,
    @Query('limit') limit: number = 100,
    @Query('page') page: number = 1,
    @Request() req,
  ) {
    return this.patientsService.findByFacility(
      facilityId,
      limit,
      page,
      req.user,
    );
  }
  constructor(private readonly patientsService: PatientsService) {}

  @Post('register/basic')
  @ApiOperation({
    summary: 'Create a new patient',
    description:
      'Creates only the patient basic record. Enrollment-specific fields such as enrollmentDate must be sent through the enrollment endpoint.',
  })
  @ApiResponse({ status: 201, description: 'Patient successfully created.' })
  create(@Body() createPatientDto: CreatePatientDto, @Request() req) {
    return this.patientsService.create(createPatientDto, req.user);
  }

  @Get()
  // @ApiResponse({ status: 200, description: 'Return all patients.' })
  @ApiOperation({ summary: 'Get all patients' })
  @UseGuards(JwtAuthGuard)
  async findAll(@Query() query: FindAllPatientsDto, @Req() req) {
    return this.patientsService.findAll(query, req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a patient by id' })
  @ApiResponse({ status: 200, description: 'Return the patient.' })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  findOne(@Param('id') id: string, @Request() req) {
    // Use readable access: allow origin/destination facilities in transfer context to read
    return this.patientsService.findOneReadable(id, req.user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a patient' })
  @ApiBody({
    type: UpdatePatientDto,
    description:
      'Patient basic update payload. To update enrollment-specific fields such as enrollmentDate, use enrollment_info_update.enrollmentInfo.',
    examples: {
      updateBasicAndEnrollment: {
        summary: 'Update basic info with enrollment nested payload',
        value: {
          primaryPhoneNumber: '+250788123456',
          enrollment_info_update: {
            enrollmentInfo: {
              enrollmentType: 'Returning',
              transferIn: false,
              isSelfReferred: true,
              registrationYear: '2026',
              primaryDiagnosis: 'Breast Cancer',
              diagnosisDate: '2026-03-08T00:00:00.000Z',
              diagnosisStage: 'Stage II',
              secondaryDiagnoses: ['Hypertension'],
              ecogScale: 2,
              ppsScale: 50,
              enrollmentDate: '2026-03-21T00:00:00.000Z',
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Patient successfully updated.' })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  update(
    @Param('id') id: string,
    @Body() updatePatientDto: UpdatePatientDto,
    @Request() req,
  ) {
    return this.patientsService.update(id, updatePatientDto, req.user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a patient' })
  @ApiResponse({ status: 200, description: 'Patient successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  remove(@Param('id') id: string, @Request() req) {
    return this.patientsService.remove(id, req.user);
  }

  @Patch(':id/restore')
  @ApiOperation({ summary: 'Restore a deleted patient' })
  @ApiResponse({ status: 200, description: 'Patient successfully restored.' })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  restore(@Param('id') id: string, @Request() req) {
    return this.patientsService.restore(id, req.user);
  }

  @Post(':id/visits')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  createVisit(
    @Param('id') id: string,
    @Body() createVisitDto: CreateVisitDto,
    @Request() req,
  ) {
    return this.patientsService.createVisit(
      id,
      createVisitDto,
      req.user.sub,
      req.user,
    );
  }

  @Get(':id/visits')
  findAllVisits(@Param('id') id: string, @Request() req) {
    return this.patientsService.findAllVisits(id, req.user);
  }

  @Get('visits/:visitId')
  findOneVisit(@Param('visitId') visitId: string, @Request() req) {
    return this.patientsService.findOneVisit(visitId, req.user);
  }

  @Patch('visits/:visitId')
  updateVisit(
    @Param('visitId') visitId: string,
    @Body() updateVisitDto: UpdateVisitDto,
    @Request() req,
  ) {
    return this.patientsService.updateVisit(visitId, updateVisitDto, req.user);
  }

  @Delete('visits/:visitId')
  removeVisit(@Param('visitId') visitId: string, @Request() req) {
    return this.patientsService.removeVisit(visitId, req.user);
  }

  @Patch('visits/:visitId/restore')
  @ApiOperation({ summary: 'Restore a deleted patient visit' })
  @ApiResponse({
    status: 200,
    description: 'Patient visit successfully restored.',
  })
  @ApiResponse({ status: 404, description: 'Patient visit not found.' })
  restoreVisit(@Param('visitId') visitId: string, @Request() req) {
    return this.patientsService.restoreVisit(visitId, req.user);
  }

  @Post(':id/enrollment')
  @ApiOperation({
    summary: 'Create a new patient enrollment',
    description:
      'Creates or updates patient enrollment details. enrollmentInfo.enrollmentDate is the supported field for persisting the patient enrollment date.',
  })
  @ApiBody({
    type: CreatePatientEnrollmentDto,
    description:
      'Enrollment payload. Pain severity should be provided under enrollmentInfo.painSeverity. enrollmentDate should be provided under enrollmentInfo.enrollmentDate.',
    examples: {
      withPainSeverityName: {
        summary: 'Preferred payload using painSeverity name and enrollmentDate',
        value: {
          enrollmentInfo: {
            enrollmentType: 'New',
            transferIn: false,
            isSelfReferred: true,
            registrationYear: '2026',
            primaryDiagnosis: 'Breast Cancer',
            diagnosisDate: '2026-03-08T00:00:00.000Z',
            diagnosisStage: 'Stage II',
            secondaryDiagnoses: ['Hypertension'],
            ecogScale: 2,
            ppsScale: 50,
            enrollmentDate: '2026-03-21T00:00:00.000Z',
            painSeverity: 'Severe',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Patient enrollment successfully created.',
  })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  createEnrollment(
    @Param('id') id: string,
    @Body() createPatientEnrollmentDto: CreatePatientEnrollmentDto,
    @Request() req,
  ) {
    return this.patientsService.createEnrollment(
      id,
      createPatientEnrollmentDto,
      req.user.sub,
      req.user,
    );
  }

  @Post(':id/palliative-care')
  @ApiOperation({
    summary: "Create or update a patient's palliative care plan",
  })
  @ApiResponse({
    status: 201,
    description: 'Palliative care plan successfully created/updated.',
  })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  createPalliativeCare(
    @Param('id') id: string,
    @Body() createPalliativeCareDto: CreatePalliativeCareDto,
    @Request() req,
  ) {
    return this.patientsService.createPalliativeCare(
      id,
      createPalliativeCareDto,
      req.user,
      req.user.sub,
    );
  }

  @Get(':id/palliative-care/history')
  @ApiOperation({ summary: 'Get palliative care change history for a patient' })
  getPalliativeHistory(@Param('id') id: string, @Request() req) {
    return this.patientsService.getPalliativeCareHistory(id, req.user);
  }

  @Post(':id/follow-up')
  @ApiOperation({
    summary:
      'Create a follow-up visit and optionally update patient information',
  })
  @ApiBody({
    type: CreateFollowUpDto,
    description:
      'Follow-up payload. If enrollment changes are included, enrollmentDate belongs under enrollment_info_update.enrollmentInfo.enrollmentDate.',
    examples: {
      followUpWithEnrollmentUpdate: {
        summary: 'Follow-up with enrollment date update',
        value: {
          visit_details: {
            visit_type: 'FollowUp',
            next_follow_up_date: '2026-03-28T00:00:00.000Z',
            notes: 'Routine review',
            visit_sequence_id: 4,
          },
          enrollment_info_update: {
            enrollmentInfo: {
              enrollmentType: 'Returning',
              transferIn: false,
              isSelfReferred: true,
              registrationYear: '2026',
              primaryDiagnosis: 'Breast Cancer',
              diagnosisDate: '2026-03-08T00:00:00.000Z',
              diagnosisStage: 'Stage II',
              secondaryDiagnoses: ['Hypertension'],
              ecogScale: 2,
              ppsScale: 50,
              enrollmentDate: '2026-03-21T00:00:00.000Z',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description:
      'Follow-up visit successfully created and patient information updated.',
  })
  @ApiResponse({ status: 404, description: 'Patient not found.' })
  createFollowUp(
    @Param('id') id: string,
    @Body() createFollowUpDto: CreateFollowUpDto,
    @Request() req,
  ) {
    return this.patientsService.createFollowUp(
      id,
      createFollowUpDto,
      req.user.sub,
      req.user,
    );
  }
}
