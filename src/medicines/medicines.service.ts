import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';

@Injectable()
export class MedicinesService {
  constructor(private prisma: PrismaService) {}

  create(createMedicineDto: CreateMedicineDto) {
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