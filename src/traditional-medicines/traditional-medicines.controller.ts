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
import { TraditionalMedicinesService } from './traditional-medicines.service';
import { CreateTraditionalMedicineDto } from './dto/create-traditional-medicine.dto';
import { UpdateTraditionalMedicineDto } from './dto/update-traditional-medicine.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Traditional Medicines Types Management')
@ApiBearerAuth()
@Controller('v1/traditional-medicines-types')
@UseGuards(JwtAuthGuard)
export class TraditionalMedicinesController {
  constructor(
    private readonly traditionalMedicinesService: TraditionalMedicinesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new traditional medicine type' })
  @ApiResponse({
    status: 201,
    description: 'Traditional medicine type successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(@Body() createTraditionalMedicineDto: CreateTraditionalMedicineDto) {
    return this.traditionalMedicinesService.create(
      createTraditionalMedicineDto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all traditional medicine types' })
  @ApiResponse({
    status: 200,
    description: 'Return all traditional medicine types.',
  })
  findAll() {
    return this.traditionalMedicinesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a traditional medicine type by id' })
  @ApiResponse({
    status: 200,
    description: 'Return the traditional medicine type.',
  })
  @ApiResponse({
    status: 404,
    description: 'Traditional medicine type not found.',
  })
  findOne(@Param('id') id: string) {
    return this.traditionalMedicinesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a traditional medicine type' })
  @ApiResponse({
    status: 200,
    description: 'Traditional medicine type successfully updated.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({
    status: 404,
    description: 'Traditional medicine type not found.',
  })
  update(
    @Param('id') id: string,
    @Body() updateTraditionalMedicineDto: UpdateTraditionalMedicineDto,
  ) {
    return this.traditionalMedicinesService.update(
      id,
      updateTraditionalMedicineDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a traditional medicine type' })
  @ApiResponse({
    status: 200,
    description: 'Traditional medicine type successfully deleted.',
  })
  @ApiResponse({
    status: 404,
    description: 'Traditional medicine type not found.',
  })
  remove(@Param('id') id: string) {
    return this.traditionalMedicinesService.remove(id);
  }
}
