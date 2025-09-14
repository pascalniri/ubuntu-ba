import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import { UpdateInterventionDto } from './dto/update-intervention.dto';

@Injectable()
export class InterventionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createInterventionDto: CreateInterventionDto) {
    if (!createInterventionDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingIntervention = await this.prisma.intervention.findFirst({
      where: {
        name: createInterventionDto.name,
        deleted_at: null,
      },
    });

    if (existingIntervention) {
      throw new BadRequestException(
        'Intervention with this name already exists',
      );
    }

    const { goalId, goalIds, status, name, description } =
      createInterventionDto as any; // status ignored
    const connectIds = Array.from(
      new Set(
        [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
      ),
    );
    const created = await this.prisma.intervention.create({
      data: {
        name,
        description,
        ...(connectIds.length
          ? { goals: { connect: connectIds.map((id) => ({ id })) } }
          : {}),
      },
    });
    return this.findOne(created.id);
  }

  async batchCreate(dtos: CreateInterventionDto[]) {
    if (!dtos.length) return [];
    const created: any[] = [];
    for (const d of dtos) {
      const { goalId, goalIds, status, name, description } = d as any;
      const connectIds = Array.from(
        new Set(
          [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
        ),
      );
      const row = await this.prisma.intervention.create({
        data: {
          name,
          description,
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
    let goalIds: string[] | undefined = undefined;
    if (goalIdsCsv)
      goalIds = goalIdsCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    else if (goalId) goalIds = [goalId];
    const where: any = { deleted_at: null };
    if (goalIds && goalIds.length === 1) {
      where.goals = { some: { id: goalIds[0] } };
    } else if (goalIds && goalIds.length > 1) {
      if (match === 'all') {
        where.AND = goalIds.map((id) => ({ goals: { some: { id } } }));
      } else {
        where.goals = { some: { id: { in: goalIds } } };
      }
    }
    const interventions = await this.prisma.intervention.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    if (!interventions.length) return [];
    const ids = interventions.map((i) => i.id);
    const goals = await this.prisma.goalOfCare.findMany({
      where: { interventions: { some: { id: { in: ids } } }, deleted_at: null },
      select: { id: true, name: true, interventions: { select: { id: true } } },
    });
    // build map interventionId -> goals
    const map: Record<string, { id: string; name: string }[]> = {};
    for (const g of goals as any[]) {
      for (const iv of g.interventions || []) {
        (map[iv.id] ||= []).push({ id: g.id, name: g.name });
      }
    }
    return interventions.map((i) => {
      const gList = map[i.id] || [];
      const goalNames = gList.map((g) => g.name);
      return {
        ...i,
        goals: gList,
        goalIds: gList.map((g) => g.id),
        goalNames,
        goalName: goalNames.length ? goalNames.join(', ') : null,
      };
    });
  }

  async findOne(id: string) {
    const intervention: any = await this.prisma.intervention.findFirst({
      where: { id, deleted_at: null },
    });
    if (!intervention) {
      throw new NotFoundException(`Intervention with ID ${id} not found`);
    }
    const goals = await this.prisma.goalOfCare.findMany({
      where: { interventions: { some: { id } }, deleted_at: null },
      select: { id: true, name: true },
    });
    const goalNames = goals.map((g: any) => g.name);
    return {
      ...intervention,
      goals,
      goalIds: goals.map((g: any) => g.id),
      goalNames,
      goalName: goalNames.length ? goalNames.join(', ') : null,
    };
  }

  async update(id: string, updateInterventionDto: UpdateInterventionDto) {
    await this.findOne(id);
    // Only enforce & validate name if provided (permit description/goals-only updates)
    if (updateInterventionDto.name !== undefined) {
      const trimmed = updateInterventionDto.name.trim();
      if (!trimmed) throw new BadRequestException('Name cannot be empty');
      const existingIntervention = await this.prisma.intervention.findFirst({
        where: { name: trimmed, id: { not: id }, deleted_at: null },
      });
      if (existingIntervention) {
        throw new BadRequestException(
          'Intervention with this name already exists',
        );
      }
      // normalize name
      (updateInterventionDto as any).name = trimmed;
    }

    // Update core fields (excluding goal linkage arrays)
    const { goalId, goalIds, name, description } = updateInterventionDto as any;
    const connectIds = Array.from(
      new Set(
        [goalId, ...(Array.isArray(goalIds) ? goalIds : [])].filter(Boolean),
      ),
    );
    // If provided, set new goal list (disconnect all first); if none provided keep existing relations
    if (connectIds.length) {
      await this.prisma.intervention.update({
        where: { id },
        data: {
          ...(name ? { name } : {}),
          ...(description !== undefined ? { description } : {}),
          goals: { set: [], connect: connectIds.map((id) => ({ id })) },
        } as any,
      });
    } else {
      await this.prisma.intervention.update({
        where: { id },
        data: {
          ...(name ? { name } : {}),
          ...(description !== undefined ? { description } : {}),
        },
      });
    }
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.intervention.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
