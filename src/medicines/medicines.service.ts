import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';

@Injectable()
export class MedicinesService {
  constructor(private prisma: PrismaService) {}

  async create(createMedicineDto: CreateMedicineDto) {
    if (!createMedicineDto.name || createMedicineDto.name.length < 3) {
      throw new BadRequestException(
        'Medicine name is required and must be at least 3 characters long',
      );
    }
    const existingMedicine = await this.prisma.medicine.findFirst({
      where: {
        name: createMedicineDto.name,
        deleted_at: null,
      },
    });

    if (existingMedicine) {
      throw new ConflictException('Medicine with this name already exists');
    }

    const { goalId, goalIds, status, name, description } =
      createMedicineDto as any;
    const connectIds = Array.from(
      new Set(
        [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
      ),
    );
    const data: any = {
      name,
      ...(description !== undefined ? { description } : {}),
    };
    const created = await this.prisma.medicine.create({
      data: {
        ...data,
        ...(connectIds.length
          ? { goals: { connect: connectIds.map((id) => ({ id })) } }
          : {}),
      },
    });
    return this.findOne(created.id);
  }

  async batchCreate(dtos: CreateMedicineDto[]) {
    if (!dtos.length) return [];
    const created: any[] = [];
    for (const d of dtos) {
      const { goalId, goalIds, status, name, description } = d as any;
      const connectIds = Array.from(
        new Set(
          [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
        ),
      );
      const data: any = {
        name,
        ...(description !== undefined ? { description } : {}),
      };
      const row = await this.prisma.medicine.create({
        data: {
          ...data,
          ...(connectIds.length
            ? { goals: { connect: connectIds.map((id) => ({ id })) } }
            : {}),
        },
      });
      created.push(await this.findOne(row.id));
    }
    return created;
  }

  async findAll(
    goalId?: string,
    goalIdsCsv?: string,
    match: 'any' | 'all' = 'any',
  ) {
    let goalIds: string[] | undefined;
    if (goalIdsCsv)
      goalIds = goalIdsCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    else if (goalId) goalIds = [goalId];
    const where: any = { deleted_at: null };
    if (goalIds && goalIds.length === 1)
      where.goals = { some: { id: goalIds[0] } };
    else if (goalIds && goalIds.length > 1) {
      if (match === 'all')
        where.AND = goalIds.map((id) => ({ goals: { some: { id } } }));
      else where.goals = { some: { id: { in: goalIds } } };
    }
    const medicines = await this.prisma.medicine.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    if (!medicines.length) return [];
    const ids = medicines.map((m) => m.id);
    const goals = await this.prisma.goalOfCare.findMany({
      where: { medicines: { some: { id: { in: ids } } }, deleted_at: null },
      select: { id: true, name: true, medicines: { select: { id: true } } },
    });
    const map: Record<string, { id: string; name: string }[]> = {};
    for (const g of goals as any[]) {
      for (const m of g.medicines || []) {
        (map[m.id] ||= []).push({ id: g.id, name: g.name });
      }
    }
    return medicines.map((m) => {
      const gList = map[m.id] || [];
      const goalNames = gList.map((g) => g.name);
      return {
        ...m,
        goals: gList,
        goalIds: gList.map((g) => g.id),
        goalNames,
        goalName: goalNames.length ? goalNames.join(', ') : null,
      };
    });
  }

  async findOne(id: string) {
    const medicine: any = await this.prisma.medicine.findFirst({
      where: { id, deleted_at: null },
    });

    if (!medicine) {
      throw new NotFoundException(`Medicine with ID ${id} not found`);
    }

    // Fetch related goals through reverse lookup
    const goals = await this.prisma.goalOfCare.findMany({
      where: { medicines: { some: { id: medicine.id } }, deleted_at: null },
      select: { id: true, name: true },
    });
    const goalNames = goals.map((g: any) => g.name);
    return {
      ...medicine,
      goals,
      goalIds: goals.map((g: any) => g.id),
      goalNames,
      goalName: goalNames.length ? goalNames.join(', ') : null,
    };
  }

  async update(id: string, updateMedicineDto: UpdateMedicineDto) {
    await this.findOne(id);

    // Only validate name if provided (allow partial description-only updates)
    if (updateMedicineDto.name !== undefined) {
      const trimmed = updateMedicineDto.name.trim();
      if (!trimmed) {
        throw new BadRequestException('Medicine name cannot be empty');
      }
      const existingMedicine = await this.prisma.medicine.findFirst({
        where: { name: trimmed, id: { not: id }, deleted_at: null },
      });
      if (existingMedicine) {
        throw new ConflictException('Medicine with this name already exists');
      }
      (updateMedicineDto as any).name = trimmed;
    }

    const { goalId, goalIds, name, description } = updateMedicineDto as any;
    const connectIds = Array.from(
      new Set(
        [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
      ),
    );
    if (connectIds.length) {
      // Clear then reconnect (two-step to avoid needing include typing)
      await this.prisma.medicine.update({
        where: { id },
        data: { goals: { set: [] } } as any,
      });
      const data: any = {
        ...(name ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        goals: { connect: connectIds.map((id) => ({ id })) },
      };
      await this.prisma.medicine.update({ where: { id }, data });
    } else {
      const data: any = {
        ...(name ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
      };
      await this.prisma.medicine.update({ where: { id }, data });
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.medicine.delete({ where: { id } });
  }
}
