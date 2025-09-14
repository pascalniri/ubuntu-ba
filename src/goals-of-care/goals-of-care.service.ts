import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalOfCareDto } from './dto/create-goal-of-care.dto';
import { UpdateGoalOfCareDto } from './dto/update-goal-of-care.dto';
// Applicability DTOs removed after refactor to direct goalId columns.

@Injectable()
export class GoalsOfCareService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateGoalOfCareDto) {
    const exists = await this.prisma.goalOfCare.findFirst({
      where: { name: dto.name },
    });
    if (exists) throw new BadRequestException('Goal name already exists');
    try {
      return await this.prisma.goalOfCare.create({ data: { ...dto } });
    } catch (e: any) {
      if (e.code === 'P2002') {
        throw new BadRequestException('Goal name already exists');
      }
      throw e;
    }
  }

  async findAll() {
    const goals = await this.prisma.goalOfCare.findMany({
      where: { deleted_at: null },
      orderBy: { created_at: 'asc' },
    });
    // For each goal fetch related entities via implicit M:N relations
    return Promise.all(
      goals.map(async (g) => {
        const [interventions, medicines, treatments] = await Promise.all([
          this.prisma.intervention
            .findMany({
              where: { deleted_at: null, goals: { some: { id: g.id } } },
              select: { id: true, name: true, description: true },
            })
            .catch(() => []),
          this.prisma.medicine
            .findMany({
              where: { deleted_at: null, goals: { some: { id: g.id } } },
              select: { id: true, name: true },
            })
            .catch(() => []),
          this.prisma.treatment
            .findMany({
              where: { deleted_at: null, goals: { some: { id: g.id } } },
              select: { id: true, name: true },
            })
            .catch(() => []),
        ]);
        return { ...g, interventions, medicines, treatments };
      }),
    );
  }

  async findOne(id: string) {
    const goal = await this.prisma.goalOfCare.findFirst({
      where: { id, deleted_at: null },
    });
    if (!goal) throw new NotFoundException('Goal not found');
    const [interventions, medicines, treatments] = await Promise.all([
      this.prisma.intervention
        .findMany({
          where: { deleted_at: null, goals: { some: { id } } },
          select: { id: true, name: true, description: true },
        })
        .catch(() => []),
      this.prisma.medicine
        .findMany({
          where: { deleted_at: null, goals: { some: { id } } },
          select: { id: true, name: true },
        })
        .catch(() => []),
      this.prisma.treatment
        .findMany({
          where: { deleted_at: null, goals: { some: { id } } },
          select: { id: true, name: true },
        })
        .catch(() => []),
    ]);
    return { ...goal, interventions, medicines, treatments };
  }

  async update(id: string, dto: UpdateGoalOfCareDto) {
    await this.findOne(id);
    if (dto.name) {
      const dup = await this.prisma.goalOfCare.findFirst({
        where: { name: dto.name, id: { not: id }, deleted_at: null },
      });
      if (dup) throw new BadRequestException('Goal name already exists');
    }
    return this.prisma.goalOfCare.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.goalOfCare.delete({
      where: { id },
    });
  }

  // All applicability upsert & bulk operations removed.
  // Patient goal tracking
  async assignGoalToPatient(
    patientId: string,
    goalId: string,
    reason?: string,
    changedBy?: string,
  ) {
    await this.ensureGoal(goalId);
    await this.ensurePatient(patientId);
    // Close any active goal first
    await this.prisma.patientGoalOfCare.updateMany({
      where: { patientId, end_date: null },
      data: { end_date: new Date() },
    });
    return this.prisma.patientGoalOfCare.create({
      data: { patientId, goalId, reason, changed_by: changedBy },
    });
  }

  async currentGoalForPatient(patientId: string) {
    return this.prisma.patientGoalOfCare.findFirst({
      where: { patientId, end_date: null },
      include: { goal: true },
    });
  }

  async goalHistoryForPatient(patientId: string) {
    return this.prisma.patientGoalOfCare.findMany({
      where: { patientId },
      include: { goal: true },
      orderBy: { start_date: 'desc' },
    });
  }

  // Applicability matrix & patient-scope filtered lists removed.

  // Helpers
  private async ensureGoal(id: string) {
    if (
      !(await this.prisma.goalOfCare.findFirst({
        where: { id, deleted_at: null },
      }))
    )
      throw new NotFoundException('Goal not found');
  }
  // ensureIntervention / ensureMedicine / ensureTreatment removed.
  private async ensurePatient(id: string) {
    if (
      !(await this.prisma.patient.findFirst({
        where: { id, deleted_at: null },
      }))
    )
      throw new NotFoundException('Patient not found');
  }
}
