import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { MedicinesService } from './medicines.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { isAdmin } from 'src/auth/helpers/role.helper';

@ApiTags('Medicines Management')
@ApiBearerAuth()
@Controller('v1/medicines')
@UseGuards(JwtAuthGuard)
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new medicine (Admin only)' })
  @ApiResponse({ status: 201, description: 'Medicine created successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  create(@Request() req, @Body() createMedicineDto: CreateMedicineDto) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.medicinesService.create(createMedicineDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all medicines' })
  @ApiResponse({ status: 200, description: 'Returns a list of medicines' })
  findAll() {
    return this.medicinesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a medicine by ID' })
  @ApiResponse({ status: 200, description: 'Returns the medicine with the specified ID' })
  @ApiResponse({ status: 404, description: 'Medicine not found' })
  findOne(@Param('id') id: string) {
    return this.medicinesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a medicine by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Medicine updated successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  update(@Request() req, @Param('id') id: string, @Body() updateMedicineDto: UpdateMedicineDto) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.medicinesService.update(id, updateMedicineDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a medicine by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Medicine deleted successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  remove(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
      throw new Error('Admin access required');
    }
    return this.medicinesService.remove(id);
  }
}