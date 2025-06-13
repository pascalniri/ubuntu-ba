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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FacilitiesService } from './facilities.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { isAdmin } from '../auth/helpers/role.helper';

@ApiTags('Facilities Management')
@ApiBearerAuth()
@Controller('v1/facilities')
@UseGuards(JwtAuthGuard)
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new facility (Admin only)' })
  @ApiResponse({ status: 201, description: 'Facility created successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async create(@Request() req, @Body() createFacilityDto: CreateFacilityDto) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.facilitiesService.create(createFacilityDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all facilities' })
  @ApiResponse({ status: 200, description: 'Return all facilities' })
  async findAll() {
    return this.facilitiesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a facility by id' })
  @ApiResponse({ status: 200, description: 'Return the facility' })
  @ApiResponse({ status: 404, description: 'Facility not found' })
  async findOne(@Param('id') id: string) {
    return this.facilitiesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a facility (Admin only)' })
  @ApiResponse({ status: 200, description: 'Facility updated successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Facility not found' })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateFacilityDto: UpdateFacilityDto,
  ) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.facilitiesService.update(id, updateFacilityDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a facility (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Facility soft deleted successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Facility not found' })
  async remove(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.facilitiesService.remove(id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore a soft-deleted facility (Admin only)' })
  @ApiResponse({ status: 200, description: 'Facility restored successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Facility not found' })
  async restore(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.facilitiesService.restore(id);
  }
}
