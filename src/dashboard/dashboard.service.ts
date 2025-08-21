import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

import { LostToFollowUpQueryDto } from './dto/lost-to-follow-up-query.dto';
import { LostToFollowUpPatientDto } from './dto/lost-to-follow-up.dto';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getAdminDashboard() {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // 1. Palliative Care Patients (patients with a palliative_care record)
    const palliativeThisMonth = await this.prisma.patient.count({
      where: {
        palliative_care: {
          NOT: { deleted_at: { not: null } },
        },
        created_at: { gte: startOfThisMonth },
        deleted_at: null,
      },
    });
    const palliativeLastMonth = await this.prisma.patient.count({
      where: {
        palliative_care: {
          NOT: { deleted_at: { not: null } },
        },
        created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
        deleted_at: null,
      },
    });

    // 2. Late Follow-ups (patients whose next_follow_up_date is before now and not null)
    const lateFollowUpsThisMonth = await this.prisma.patientVisit.count({
      where: {
        next_follow_up_date: { lt: now, not: null },
        created_at: { gte: startOfThisMonth },
        deleted_at: null,
      },
    });
    const lateFollowUpsLastMonth = await this.prisma.patientVisit.count({
      where: {
        next_follow_up_date: { lt: startOfThisMonth, not: null },
        created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
        deleted_at: null,
      },
    });

    // 3. Facility Staff (FocalPointStaff, Doctor, Nurse, DataManager, MEOfficer)
    const staffRoles: UserRole[] = [
      UserRole.FocalPointStaff,
      UserRole.Doctor,
      UserRole.Nurse,
      UserRole.DataManager,
      UserRole.MEOfficer,
      UserRole.DataAnalyst,
    ];
    const staffThisMonth = await this.prisma.user.count({
      where: {
        role: { in: staffRoles },
        is_active: true,
        created_at: { lte: now },
        deleted_at: null,
      },
    });
    const staffLastMonth = await this.prisma.user.count({
      where: {
        role: { in: staffRoles },
        is_active: true,
        created_at: { lte: startOfLastMonth },
        deleted_at: null,
      },
    });

    // 4. Community Health Reps (CHO, CHOSupervisor)
    const repRoles: UserRole[] = [UserRole.CHO, UserRole.CHOSupervisor];
    const repsThisMonth = await this.prisma.user.count({
      where: {
        role: { in: repRoles },
        is_active: true,
        created_at: { lte: now },
        deleted_at: null,
      },
    });
    const repsLastMonth = await this.prisma.user.count({
      where: {
        role: { in: repRoles },
        is_active: true,
        created_at: { lte: startOfLastMonth },
        deleted_at: null,
      },
    });

    return {
      palliativeCarePatients: {
        count: palliativeThisMonth,
        change: palliativeThisMonth - palliativeLastMonth,
      },
      lateFollowUps: {
        count: lateFollowUpsThisMonth,
        change: lateFollowUpsThisMonth - lateFollowUpsLastMonth,
      },
      facilityStaff: {
        count: staffThisMonth,
        change: staffThisMonth - staffLastMonth,
      },
      communityHealthReps: {
        count: repsThisMonth,
        change: repsThisMonth - repsLastMonth,
      },
    };
  }
  /**
   * Returns patients lost to follow up (missed their scheduled follow-up by more than X days)
   * Supports filtering by region and searching by name or ID
   */
  async getLostToFollowUpPatients(
    query: LostToFollowUpQueryDto,
    user: any,
  ): Promise<LostToFollowUpPatientDto[]> {
    const now = new Date();
    const daysLateThreshold = 1;

    // Build patient filters
    const patientFilters: any = {
      deleted_at: null,
      outcome: 'Lost to Followup',
    };
    if (query.region) {
      patientFilters.province = query.region;
    }
    if (query.search) {
      patientFilters.OR = [
        { firstname: { contains: query.search, mode: 'insensitive' } },
        { lastname: { contains: query.search, mode: 'insensitive' } },
        { id: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    if (user?.role !== 'Admin' && user?.facility_id) {
      patientFilters.facilityId = user.facility_id;
    }

    // Get all patients with outcome 'Lost to Followup'
    const patients = await this.prisma.patient.findMany({
      where: patientFilters,
      include: {
        visits: {
          orderBy: { visit_date: 'desc' },
        },
      },
    });

    // Map patients to DTOs, using latest visit if available
    const result: LostToFollowUpPatientDto[] = [];
    for (const patient of patients) {
      let lastVisitDate = patient.created_at;
      let daysLate = 0;
      let program = 'Paper-based';
      if (patient.visits && patient.visits.length > 0) {
        const latestVisit = patient.visits[0];
        lastVisitDate = latestVisit.visit_date || latestVisit.created_at;
        if (latestVisit.next_follow_up_date) {
          daysLate = Math.floor(
            (now.getTime() - latestVisit.next_follow_up_date.getTime()) /
              (1000 * 60 * 60 * 24),
          );
        }
        program = 'Palliative Care';
      }
      result.push({
        id: patient.id,
        ubuntuHealthId: patient.ubuntuHealthId ?? '',
        emrPatientId: patient.emrPatientId ?? '',
        name: [patient.firstname, patient.lastname].filter(Boolean).join(' '),
        age: patient.age ?? 0,
        gender: patient.gender ?? '',
        region: patient.province ?? '',
        lastVisit: lastVisitDate.toISOString().split('T')[0],
        daysLate,
        phone: patient.primaryPhoneNumber ?? '',
        program,
      });
    }
    return result;
  }
}
