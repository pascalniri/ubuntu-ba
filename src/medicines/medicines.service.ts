import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';

@Injectable()
export class MedicinesService {
  constructor(private prisma: PrismaService) {}

  async create(createMedicineDto: CreateMedicineDto) {
    if (!createMedicineDto.name || createMedicineDto.name.length < 3) {
        throw new BadRequestException('Medicine name is required and must be at least 3 characters long');
    }
    const existingMedicine = await this.prisma.medicine.findFirst({
      where: {
        name: createMedicineDto.name,
      },
    });
    
    if (existingMedicine) {
        throw new ConflictException('Medicine with this name already exists');
    }

    return this.prisma.medicine.create({
      data: createMedicineDto,
    });
  }

  findAll() {
    return this.prisma.medicine.findMany({
      where: {
        deleted_at: null,
      },
    });
  }

  findOne(id: string) {
    return this.prisma.medicine.findUnique({
      where: { id },
    });
  }

  update(id: string, updateMedicineDto: UpdateMedicineDto) {
    if (!updateMedicineDto.name) {
        throw new BadRequestException('Medicine name is required');
    }
    
    return this.prisma.medicine.update({
      where: { id },
      data: updateMedicineDto,
    });
  }

  remove(id: string) {
    return this.prisma.medicine.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
} 