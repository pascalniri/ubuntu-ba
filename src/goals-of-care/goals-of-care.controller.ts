import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Delete,
  Query,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
// ApplicabilityStatus removed after refactor to direct goalId links.
import { GoalsOfCareService } from './goals-of-care.service';
import { CreateGoalOfCareDto } from './dto/create-goal-of-care.dto';
import { UpdateGoalOfCareDto } from './dto/update-goal-of-care.dto';
// Removed applicability DTO imports.
import { AssignPatientGoalDto } from './dto/assign-patient-goal.dto';

@ApiTags('Goals Of Care')
@Controller('v1/goals-of-care')
export class GoalsOfCareController {
  constructor(private service: GoalsOfCareService) {}

  // parseStatus removed.

  @Post()
  @ApiOperation({
    summary: 'Create Goal',
    description: 'Create a new Goal of Care (unique name).',
  })
  @ApiBody({ type: CreateGoalOfCareDto })
  create(@Body() dto: CreateGoalOfCareDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List Goals',
    description:
      'List all active (non-deleted) goals with applicability collections.',
  })
  list() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get Goal',
    description: 'Fetch a single goal including applicability.',
  })
  @ApiParam({ name: 'id' })
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update Goal',
    description: 'Patch mutable fields of a goal.',
  })
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateGoalOfCareDto })
  update(@Param('id') id: string, @Body() dto: UpdateGoalOfCareDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete Goal',
    description:
      'Soft delete a goal (historical patient assignments retained).',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  // Applicability endpoints removed.

  // ...

  // ...

  // ...

  // ...

  @Post(':goalId/assign')
  @ApiOperation({
    summary: 'Assign Goal To Patient',
    description: 'Ends any active goal for the patient and assigns this goal.',
  })
  @ApiParam({ name: 'goalId' })
  @ApiBody({ type: AssignPatientGoalDto })
  assign(@Param('goalId') goalId: string, @Body() dto: AssignPatientGoalDto) {
    return this.service.assignGoalToPatient(dto.patientId, goalId, dto.reason);
  }

  @Get('patient/:patientId/current')
  @ApiOperation({
    summary: 'Current Patient Goal',
    description: 'Returns the active goal of care for a patient (if any).',
  })
  @ApiParam({ name: 'patientId' })
  current(@Param('patientId') patientId: string) {
    return this.service.currentGoalForPatient(patientId);
  }

  @Get('patient/:patientId/history')
  @ApiOperation({
    summary: 'Patient Goal History',
    description: 'Chronological list of all goals assigned to the patient.',
  })
  @ApiParam({ name: 'patientId' })
  history(@Param('patientId') patientId: string) {
    return this.service.goalHistoryForPatient(patientId);
  }

  // applicability matrix removed.

  // patient interventions by applicability removed.

  // patient medicines by applicability removed.
}
