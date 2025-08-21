import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTraditionalMedicineDto } from './dto/create-traditional-medicine.dto';
import { UpdateTraditionalMedicineDto } from './dto/update-traditional-medicine.dto';

@Injectable()
export class TraditionalMedicinesService {
  constructor(private prisma: PrismaService) {}

  async create(createTraditionalMedicineDto: CreateTraditionalMedicineDto) {
    if (!createTraditionalMedicineDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingTraditionalMedicine =
      await this.prisma.traditionalMedicine.findFirst({
        where: {
          name: createTraditionalMedicineDto.name,
        },
      });

    if (existingTraditionalMedicine) {
      throw new BadRequestException('Traditional medicine type already exists');
    }

    return this.prisma.traditionalMedicine.create({
      data: createTraditionalMedicineDto,
    });
  }

  async findAll() {
    return this.prisma.traditionalMedicine.findMany({
      where: {
        deleted_at: null,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const traditionalMedicine = await this.prisma.traditionalMedicine.findFirst(
      {
        where: {
          id,
          deleted_at: null,
        },
      },
    );

    if (!traditionalMedicine) {
      throw new NotFoundException('Traditional medicine type not found');
    }

    return traditionalMedicine;
  }

  async update(
    id: string,
    updateTraditionalMedicineDto: UpdateTraditionalMedicineDto,
  ) {
    if (!updateTraditionalMedicineDto.name) {
      throw new BadRequestException('Name is required');
    }

    await this.findOne(id);

    return this.prisma.traditionalMedicine.update({
      where: { id },
      data: updateTraditionalMedicineDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.traditionalMedicine.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
