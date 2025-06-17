import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { InterventionsService } from './interventions.service';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import { UpdateInterventionDto } from './dto/update-intervention.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Interventions Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/interventions')
export class InterventionsController {
  constructor(private readonly interventionsService: InterventionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new intervention (Admin only)' })
  @ApiResponse({ status: 201, description: 'The intervention has been successfully created.' })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  create(@Request() req, @Body() createInterventionDto: CreateInterventionDto) {
    return this.interventionsService.create(createInterventionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all interventions' })
  @ApiResponse({ status: 200, description: 'Return all interventions.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  findAll() {
    return this.interventionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an intervention by id' })
  @ApiResponse({ status: 200, description: 'Return the intervention.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Intervention not found.' })
  findOne(@Param('id') id: string) {
    return this.interventionsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an intervention (Admin only)' })
  @ApiResponse({ status: 200, description: 'The intervention has been successfully updated.' })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Intervention not found.' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateInterventionDto: UpdateInterventionDto,
  ) {
    return this.interventionsService.update(id, updateInterventionDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an intervention (Admin only)' })
  @ApiResponse({ status: 200, description: 'The intervention has been successfully deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Intervention not found.' })
  remove(@Request() req, @Param('id') id: string) {
    return this.interventionsService.remove(id);
  }
} 