import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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

  async findOne(id: string) {
    const medicine = await this.prisma.medicine.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${id} not found`);
    }

    return medicine;
  }

  async update(id: string, updateMedicineDto: UpdateMedicineDto) {
    await this.findOne(id);

    if (!updateMedicineDto.name) {
        throw new BadRequestException('Medicine name is required');
    }

    const existingMedicine = await this.prisma.medicine.findFirst({
      where: {
        name: updateMedicineDto.name,
      },
    });

    if (existingMedicine) {
      throw new ConflictException('Medicine with this name already exists');
    }

    return this.prisma.medicine.update({
      where: { id },
      data: updateMedicineDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.medicine.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
} 