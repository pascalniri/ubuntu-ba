import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    // Palliative care patients: patients with a PatientPalliativeCare record
    const palliativeCareCount = await this.prisma.patientPalliativeCare.count({
      where: { deleted_at: null },
    });

    // Facility staff: users with facility-related roles
    const facilityStaffRoles: UserRole[] = [
      UserRole.Doctor,
      UserRole.Nurse,
      UserRole.FocalPointStaff,
      UserRole.CHO,
      UserRole.CHOSupervisor,
    ];
    const facilityStaffCount = await this.prisma.user.count({
      where: {
        role: { in: facilityStaffRoles },
        deleted_at: null,
      },
    });

    // Community health reps: users with role 'CHO' or 'CHOSupervisor'
    const chrRoles: UserRole[] = [UserRole.CHO, UserRole.CHOSupervisor];
    const communityHealthRepsCount = await this.prisma.user.count({
      where: {
        role: { in: chrRoles },
        deleted_at: null,
      },
    });

    // Late followups: patients with a SCHEDULED visit date in the past
    const now = new Date();
    const lateFollowupsCount = await this.prisma.patientVisit.count({
      where: {
        status: 'SCHEDULED',
        visit_date: { lt: now },
        deleted_at: null,
      },
    });

    // Calculate 'change' as the count of new records added in the current month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const palliativeCareChange = await this.prisma.patientPalliativeCare.count({
      where: {
        deleted_at: null,
        created_at: { gte: startOfMonth, lt: now },
      },
    });

    const facilityStaffChange = await this.prisma.user.count({
      where: {
        role: { in: facilityStaffRoles },
        deleted_at: null,
        created_at: { gte: startOfMonth, lt: now },
      },
    });

    const communityHealthRepsChange = await this.prisma.user.count({
      where: {
        role: { in: chrRoles },
        deleted_at: null,
        created_at: { gte: startOfMonth, lt: now },
      },
    });

    const lateFollowupsChange = await this.prisma.patientVisit.count({
      where: {
        status: 'SCHEDULED',
        visit_date: { lt: now },
        deleted_at: null,
        created_at: { gte: startOfMonth, lt: now },
      },
    });

    return {
      palliativeCarePatients: {
        count: palliativeCareCount,
        change: palliativeCareChange,
      },
      lateFollowups: { count: lateFollowupsCount, change: lateFollowupsChange },
      facilityStaff: { count: facilityStaffCount, change: facilityStaffChange },
      communityHealthReps: {
        count: communityHealthRepsCount,
        change: communityHealthRepsChange,
      },
    };
  }
}
