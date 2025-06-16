import { Controller, Get, Post, Body, Patch, Param, Delete, Request, ForbiddenException } from '@nestjs/common';
import { MedicinesService } from './medicines.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import { isAdmin } from '../auth/helpers/role.helper';

@Controller('medicines')
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  @Post()
  create(@Request() req, @Body() createMedicineDto: CreateMedicineDto) {
    if (!isAdmin(req.user)) {
        throw new ForbiddenException('Admin access required');
    }
    return this.medicinesService.create(createMedicineDto);
  }

  @Get()
  findAll() {
    return this.medicinesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.medicinesService.findOne(id);
  }

  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() updateMedicineDto: UpdateMedicineDto) {
    if (!isAdmin(req.user)) {
        throw new ForbiddenException('Admin access required');
    }
    return this.medicinesService.update(id, updateMedicineDto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
        throw new ForbiddenException('Admin access required');
    }
    return this.medicinesService.remove(id);
  }
}