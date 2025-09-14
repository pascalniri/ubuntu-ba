import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
  Query,
} from '@nestjs/common';
import { MedicinesService } from './medicines.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('Medicines Management')
// Authentication guard removed per request; endpoints are now public.
@Controller('v1/medicines')
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new medicine (Admin only)' })
  @ApiResponse({ status: 201, description: 'Medicine created successfully' })
  create(@Request() req, @Body() createMedicineDto: CreateMedicineDto) {
    return this.medicinesService.create(createMedicineDto);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Batch create medicines (optional goal linkage)' })
  @ApiBody({
    schema: {
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/CreateMedicineDto' },
        },
      },
      required: ['items'],
    },
  })
  batch(@Body() body: { items: CreateMedicineDto[] }) {
    return this.medicinesService.batchCreate(body.items || []);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all medicines (optionally filtered by goalId - many-to-many)',
  })
  @ApiQuery({
    name: 'goalId',
    required: false,
    description: 'Return only medicines linked to this Goal of Care',
  })
  @ApiResponse({ status: 200, description: 'List of medicines' })
  findAll(@Query('goalId') goalId?: string) {
    return this.medicinesService.findAll(goalId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a medicine by ID' })
  @ApiResponse({ status: 200, description: 'Medicine details' })
  @ApiResponse({ status: 404, description: 'Medicine not found' })
  findOne(@Param('id') id: string) {
    return this.medicinesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a medicine by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Medicine updated successfully' })
  @ApiResponse({ status: 404, description: 'Medicine not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateMedicineDto: UpdateMedicineDto,
  ) {
    return this.medicinesService.update(id, updateMedicineDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a medicine by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Medicine deleted successfully' })
  @ApiResponse({ status: 404, description: 'Medicine not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.medicinesService.remove(id);
  }
}
