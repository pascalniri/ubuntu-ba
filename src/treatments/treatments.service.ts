import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';

@Injectable()
export class TreatmentsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTreatmentDto) {
    if (!dto.name) throw new BadRequestException('Name required');
    const dup = await this.prisma.treatment.findFirst({
      where: { name: dto.name, deleted_at: null },
    });
    if (dup) throw new ConflictException('Treatment name already exists');
    const { goalId, goalIds, status, name, description } = dto as any; // status ignored; schema only has name & description
    const connectIds = Array.from(
      new Set(
        [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
      ),
    );
    const data: any = {
      name,
      ...(description !== undefined ? { description } : {}),
    };
    const created = await this.prisma.treatment.create({
      data: {
        ...data,
        ...(connectIds.length
          ? { goals: { connect: connectIds.map((id) => ({ id })) } }
          : {}),
      },
    });
    return this.findOne(created.id);
  }

  async batchCreate(dtos: CreateTreatmentDto[]) {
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
      const row = await this.prisma.treatment.create({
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
    const treatments = await this.prisma.treatment.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    if (!treatments.length) return [];
    const ids = treatments.map((t) => t.id);
    const goals = await this.prisma.goalOfCare.findMany({
      where: { treatments: { some: { id: { in: ids } } }, deleted_at: null },
      select: { id: true, name: true, treatments: { select: { id: true } } },
    });
    const map: Record<string, { id: string; name: string }[]> = {};
    for (const g of goals as any[]) {
      for (const t of g.treatments || []) {
        (map[t.id] ||= []).push({ id: g.id, name: g.name });
      }
    }
    return treatments.map((t) => {
      const gList = map[t.id] || [];
      const goalNames = gList.map((g) => g.name);
      return {
        ...t,
        goals: gList,
        goalIds: gList.map((g) => g.id),
        goalNames,
        goalName: goalNames.length ? goalNames.join(', ') : null,
      };
    });
  }

  async findOne(id: string) {
    const t: any = await this.prisma.treatment.findFirst({
      where: { id, deleted_at: null },
    });
    if (!t) throw new NotFoundException('Treatment not found');
    const goals = await this.prisma.goalOfCare.findMany({
      where: { treatments: { some: { id } }, deleted_at: null },
      select: { id: true, name: true },
    });
    const goalNames = goals.map((g: any) => g.name);
    return {
      ...t,
      goals,
      goalIds: goals.map((g: any) => g.id),
      goalNames,
      goalName: goalNames.length ? goalNames.join(', ') : null,
    };
  }

  async update(id: string, dto: UpdateTreatmentDto) {
    await this.findOne(id);
    if (dto.name !== undefined) {
      const trimmed = dto.name.trim();
      if (!trimmed)
        throw new BadRequestException('Treatment name cannot be empty');
      const dup = await this.prisma.treatment.findFirst({
        where: { name: trimmed, id: { not: id }, deleted_at: null },
      });
      if (dup) throw new ConflictException('Treatment name already exists');
      (dto as any).name = trimmed;
    }
    const { goalId, goalIds, name, description } = dto as any;
    const connectIds = Array.from(
      new Set(
        [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
      ),
    );
    if (connectIds.length) {
      await this.prisma.treatment.update({
        where: { id },
        data: { goals: { set: [] } } as any,
      });
      const data: any = {
        ...(name ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        goals: { connect: connectIds.map((id) => ({ id })) },
      };
      await this.prisma.treatment.update({ where: { id }, data });
    } else {
      const data: any = {
        ...(name ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
      };
      await this.prisma.treatment.update({ where: { id }, data });
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.treatment.delete({ where: { id } });
  }
}
