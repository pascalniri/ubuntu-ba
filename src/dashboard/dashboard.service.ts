import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  NcdCategory,
  TransferStatus,
  UserRole,
  VisitType,
  VisitStatus,
  Prisma,
} from '@prisma/client';

import { LostToFollowUpQueryDto } from './dto/lost-to-follow-up-query.dto';
import { LostToFollowUpPatientDto } from './dto/lost-to-follow-up.dto';
import { DetailedAnalyticsQueryDto } from './dto/detailed-analytics-query.dto';
import { DetailedAnalyticsResponseDto } from './dto/detailed-analytics.dto';
import { HmisReportQueryDto } from './dto/hmis-report-query.dto';
import { HmisReportResponseDto } from './dto/hmis-report.dto';

export type DetailedPatient = Prisma.PatientGetPayload<{
  include: {
    enrollment: { select: { primaryDiagnosis: true } };
    painSeverity: true;
    deathInfo: true;
    PatientTransfer: {
      select: { id: true; requestedAt: true };
    };
    visits: {
      select: {
        visit_type: true;
        next_follow_up_date: true;
        visit_date: true;
        created_at: true;
        status: true;
        notes: true;
        visit_summary: true;
        next_follow_up_notes: true;
      };
    };
    facility: {
      select: {
        name: true;
        latitude: true;
        longitude: true;
        province: true;
      };
    };
    cancerDiagnosis: {
      select: {
        label: true;
        isCancer: true;
        ncdCategory: true;
      };
    };
    memberships: {
      select: {
        facility: {
          select: {
            name: true;
            latitude: true;
            longitude: true;
            province: true;
          };
        };
      };
    };
  };
}>;

@Injectable()
export class DashboardService {
  private static readonly DAY_IN_MS = 1000 * 60 * 60 * 24;

  constructor(private prisma: PrismaService) {}
  private getSpeedForTransportMode(mode?: string | null): number {
    if (!mode) return 35; // Default speed in km/h
    const normalized = mode.toLowerCase();
    if (normalized.includes('walk') || normalized.includes('foot')) return 5;
    if (normalized.includes('bicycle') || normalized.includes('bike'))
      return 15;
    if (
      normalized.includes('motorcycle') ||
      normalized.includes('moto') ||
      normalized.includes('boda')
    )
      return 35;
    if (
      normalized.includes('car') ||
      normalized.includes('taxi') ||
      normalized.includes('ambulance')
    )
      return 50;
    if (normalized.includes('bus') || normalized.includes('transport'))
      return 30;
    return 35; // Default fallback
  }

  private buildFacilityPatientScope(facilityId: string) {
    return {
      OR: [
        { facilityId },
        {
          memberships: {
            some: { facilityId, isCurrent: true },
          },
        },
        {
          AND: [
            {
              PatientTransfer: {
                some: {
                  toFacilityId: facilityId,
                  status: TransferStatus.ACCEPTED,
                },
              },
            },
            {
              visits: {
                some: {
                  visit_type: VisitType.IPD,
                  discharge_datetime: null,
                },
              },
            },
          ],
        },
      ],
    };
  }

  // Counts unique patients whose latest non-deleted visit at/before asOf
  // has a follow-up date in the past.
  private async countLateFollowUpPatients(
    asOf: Date,
    patientScope?: any,
  ): Promise<number> {
    const uniqueLatePatients = await this.prisma.patientVisit.findMany({
      where: {
        status: VisitStatus.SCHEDULED,
        visit_date: { lt: asOf },
        deleted_at: null,
        patient: {
          deleted_at: null,
          ...(patientScope ?? {}),
        },
      },
      distinct: ['patient_id'],
      select: { patient_id: true },
    });

    return uniqueLatePatients.length;
  }

  // async getAdminDashboard() {
  //   const now = new Date();
  //   const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  //   const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  //   // 1. Palliative Care Patients (current snapshot + month-over-month new additions delta)
  //   const palliativeCount = await this.prisma.patientPalliativeCare.count({
  //     where: {
  //       deleted_at: null,
  //       patient: { deleted_at: null },
  //     },
  //   });
  //   const palliativeNewThisMonth =
  //     await this.prisma.patientPalliativeCare.count({
  //       where: {
  //         deleted_at: null,
  //         patient: { deleted_at: null },
  //         created_at: { gte: startOfThisMonth, lt: now },
  //       },
  //     });
  //   const palliativeNewLastMonth =
  //     await this.prisma.patientPalliativeCare.count({
  //       where: {
  //         deleted_at: null,
  //         patient: { deleted_at: null },
  //         created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
  //       },
  //     });

  //   // 2. Late Follow-ups (unique patients currently overdue by latest visit)
  //   const lateFollowUpsNow = await this.countLateFollowUpPatients(now);
  //   const lateFollowUpsAtMonthStart =
  //     await this.countLateFollowUpPatients(startOfThisMonth);

  //   // 3. Facility Staff (current snapshot + month-over-month new additions delta)
  //   const staffRoles: UserRole[] = [
  //     UserRole.FocalPointStaff,
  //     UserRole.Doctor,
  //     UserRole.Nurse,
  //     UserRole.DataManager,
  //     UserRole.MEOfficer,
  //     UserRole.DataAnalyst,
  //   ];
  //   const staffCount = await this.prisma.user.count({
  //     where: {
  //       role: { in: staffRoles },
  //       is_active: true,
  //       deleted_at: null,
  //     },
  //   });
  //   const staffNewThisMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: staffRoles },
  //       is_active: true,
  //       created_at: { gte: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });
  //   const staffNewLastMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: staffRoles },
  //       is_active: true,
  //       created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });

  //   // 4. Community Health Reps (current snapshot + month-over-month new additions delta)
  //   const repRoles: UserRole[] = [UserRole.CHO, UserRole.CHOSupervisor];
  //   const repsCount = await this.prisma.user.count({
  //     where: {
  //       role: { in: repRoles },
  //       is_active: true,
  //       deleted_at: null,
  //     },
  //   });
  //   const repsNewThisMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: repRoles },
  //       is_active: true,
  //       created_at: { gte: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });
  //   const repsNewLastMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: repRoles },
  //       is_active: true,
  //       created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });

  //   return {
  //     palliativeCarePatients: {
  //       count: palliativeCount,
  //       change: palliativeNewThisMonth - palliativeNewLastMonth,
  //     },
  //     lateFollowUps: {
  //       count: lateFollowUpsNow,
  //       change: lateFollowUpsNow - lateFollowUpsAtMonthStart,
  //     },
  //     facilityStaff: {
  //       count: staffCount,
  //       change: staffNewThisMonth - staffNewLastMonth,
  //     },
  //     communityHealthReps: {
  //       count: repsCount,
  //       change: repsNewThisMonth - repsNewLastMonth,
  //     },
  //   };
  // }

  async getAdminDashboard() {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const staffRoles: UserRole[] = [
      UserRole.FocalPointStaff,
      UserRole.Doctor,
      UserRole.Nurse,
      UserRole.DataManager,
      UserRole.MEOfficer,
      UserRole.DataAnalyst,
    ];

    const repRoles: UserRole[] = [UserRole.CHO, UserRole.CHOSupervisor];

    const [
      palliativeCount,
      palliativeNewThisMonth,
      palliativeNewLastMonth,
      lateFollowUpsNow,
      lateFollowUpsAtMonthStart,
      staffCount,
      staffNewThisMonth,
      staffNewLastMonth,
      repsCount,
      repsNewThisMonth,
      repsNewLastMonth,
    ] = await Promise.all([
      this.prisma.patientPalliativeCare.count({
        where: {
          deleted_at: null,
          patient: { deleted_at: null },
        },
      }),

      this.prisma.patientPalliativeCare.count({
        where: {
          deleted_at: null,
          created_at: { gte: startOfThisMonth, lt: now },
          patient: { deleted_at: null },
        },
      }),

      this.prisma.patientPalliativeCare.count({
        where: {
          deleted_at: null,
          created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
          patient: { deleted_at: null },
        },
      }),

      this.countLateFollowUpPatients(now),

      this.countLateFollowUpPatients(startOfThisMonth),

      this.prisma.user.count({
        where: {
          role: { in: staffRoles },
          is_active: true,
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: staffRoles },
          is_active: true,
          created_at: { gte: startOfThisMonth },
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: staffRoles },
          is_active: true,
          created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: repRoles },
          is_active: true,
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: repRoles },
          is_active: true,
          created_at: { gte: startOfThisMonth },
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: repRoles },
          is_active: true,
          created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
          deleted_at: null,
        },
      }),
    ]);

    return {
      palliativeCarePatients: {
        count: palliativeCount,
        change: palliativeNewThisMonth - palliativeNewLastMonth,
      },

      lateFollowUps: {
        count: lateFollowUpsNow,
        change: lateFollowUpsNow - lateFollowUpsAtMonthStart,
      },

      facilityStaff: {
        count: staffCount,
        change: staffNewThisMonth - staffNewLastMonth,
      },

      communityHealthReps: {
        count: repsCount,
        change: repsNewThisMonth - repsNewLastMonth,
      },
    };
  }

  // async getDataManagerDashboard(user: any) {
  //   const facilityId = user?.facility_id;
  //   if (!facilityId) {
  //     throw new BadRequestException(
  //       'Facility context is required for data manager dashboard',
  //     );
  //   }

  //   const now = new Date();
  //   const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  //   const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  //   const facilityPatientScope = this.buildFacilityPatientScope(facilityId);

  //   const palliativeCount = await this.prisma.patientPalliativeCare.count({
  //     where: {
  //       deleted_at: null,
  //       patient: {
  //         deleted_at: null,
  //         ...facilityPatientScope,
  //       },
  //     },
  //   });
  //   const palliativeNewThisMonth =
  //     await this.prisma.patientPalliativeCare.count({
  //       where: {
  //         deleted_at: null,
  //         created_at: { gte: startOfThisMonth, lt: now },
  //         patient: {
  //           deleted_at: null,
  //           ...facilityPatientScope,
  //         },
  //       },
  //     });
  //   const palliativeNewLastMonth =
  //     await this.prisma.patientPalliativeCare.count({
  //       where: {
  //         deleted_at: null,
  //         created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
  //         patient: {
  //           deleted_at: null,
  //           ...facilityPatientScope,
  //         },
  //       },
  //     });

  //   const lateFollowUpsNow = await this.countLateFollowUpPatients(
  //     now,
  //     facilityPatientScope,
  //   );
  //   const lateFollowUpsAtMonthStart = await this.countLateFollowUpPatients(
  //     startOfThisMonth,
  //     facilityPatientScope,
  //   );

  //   const staffRoles: UserRole[] = [
  //     UserRole.FocalPointStaff,
  //     UserRole.Doctor,
  //     UserRole.Nurse,
  //     UserRole.DataManager,
  //     UserRole.MEOfficer,
  //     UserRole.DataAnalyst,
  //   ];
  //   const staffCount = await this.prisma.user.count({
  //     where: {
  //       role: { in: staffRoles },
  //       facility_id: facilityId,
  //       is_active: true,
  //       deleted_at: null,
  //     },
  //   });
  //   const staffNewThisMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: staffRoles },
  //       facility_id: facilityId,
  //       is_active: true,
  //       created_at: { gte: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });
  //   const staffNewLastMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: staffRoles },
  //       facility_id: facilityId,
  //       is_active: true,
  //       created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });

  //   const repRoles: UserRole[] = [UserRole.CHO, UserRole.CHOSupervisor];
  //   const repsCount = await this.prisma.user.count({
  //     where: {
  //       role: { in: repRoles },
  //       facility_id: facilityId,
  //       is_active: true,
  //       deleted_at: null,
  //     },
  //   });
  //   const repsNewThisMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: repRoles },
  //       facility_id: facilityId,
  //       is_active: true,
  //       created_at: { gte: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });
  //   const repsNewLastMonth = await this.prisma.user.count({
  //     where: {
  //       role: { in: repRoles },
  //       facility_id: facilityId,
  //       is_active: true,
  //       created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
  //       deleted_at: null,
  //     },
  //   });

  //   return {
  //     palliativeCarePatients: {
  //       count: palliativeCount,
  //       change: palliativeNewThisMonth - palliativeNewLastMonth,
  //     },
  //     lateFollowUps: {
  //       count: lateFollowUpsNow,
  //       change: lateFollowUpsNow - lateFollowUpsAtMonthStart,
  //     },
  //     facilityStaff: {
  //       count: staffCount,
  //       change: staffNewThisMonth - staffNewLastMonth,
  //     },
  //     communityHealthReps: {
  //       count: repsCount,
  //       change: repsNewThisMonth - repsNewLastMonth,
  //     },
  //   };
  // }

  async getDataManagerDashboard(user: any) {
    const facilityId = user?.facility_id;

    if (!facilityId) {
      throw new BadRequestException(
        'Facility context is required for data manager dashboard',
      );
    }

    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const facilityPatientScope = this.buildFacilityPatientScope(facilityId);

    const staffRoles: UserRole[] = [
      UserRole.FocalPointStaff,
      UserRole.Doctor,
      UserRole.Nurse,
      UserRole.DataManager,
      UserRole.MEOfficer,
      UserRole.DataAnalyst,
    ];

    const repRoles: UserRole[] = [UserRole.CHO, UserRole.CHOSupervisor];

    const [
      palliativeCount,
      palliativeNewThisMonth,
      palliativeNewLastMonth,
      lateFollowUpsNow,
      lateFollowUpsAtMonthStart,
      staffCount,
      staffNewThisMonth,
      staffNewLastMonth,
      repsCount,
      repsNewThisMonth,
      repsNewLastMonth,
    ] = await Promise.all([
      this.prisma.patientPalliativeCare.count({
        where: {
          deleted_at: null,
          patient: {
            deleted_at: null,
            ...facilityPatientScope,
          },
        },
      }),

      this.prisma.patientPalliativeCare.count({
        where: {
          deleted_at: null,
          created_at: { gte: startOfThisMonth, lt: now },
          patient: {
            deleted_at: null,
            ...facilityPatientScope,
          },
        },
      }),

      this.prisma.patientPalliativeCare.count({
        where: {
          deleted_at: null,
          created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
          patient: {
            deleted_at: null,
            ...facilityPatientScope,
          },
        },
      }),

      this.countLateFollowUpPatients(now, facilityPatientScope),

      this.countLateFollowUpPatients(startOfThisMonth, facilityPatientScope),

      this.prisma.user.count({
        where: {
          role: { in: staffRoles },
          facility_id: facilityId,
          is_active: true,
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: staffRoles },
          facility_id: facilityId,
          is_active: true,
          created_at: { gte: startOfThisMonth },
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: staffRoles },
          facility_id: facilityId,
          is_active: true,
          created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: repRoles },
          facility_id: facilityId,
          is_active: true,
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: repRoles },
          facility_id: facilityId,
          is_active: true,
          created_at: { gte: startOfThisMonth },
          deleted_at: null,
        },
      }),

      this.prisma.user.count({
        where: {
          role: { in: repRoles },
          facility_id: facilityId,
          is_active: true,
          created_at: { gte: startOfLastMonth, lt: startOfThisMonth },
          deleted_at: null,
        },
      }),
    ]);

    return {
      palliativeCarePatients: {
        count: palliativeCount,
        change: palliativeNewThisMonth - palliativeNewLastMonth,
      },

      lateFollowUps: {
        count: lateFollowUpsNow,
        change: lateFollowUpsNow - lateFollowUpsAtMonthStart,
      },

      facilityStaff: {
        count: staffCount,
        change: staffNewThisMonth - staffNewLastMonth,
      },

      communityHealthReps: {
        count: repsCount,
        change: repsNewThisMonth - repsNewLastMonth,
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
    const thresholdDate = new Date(
      now.getTime() - daysLateThreshold * DashboardService.DAY_IN_MS,
    );

    // Build patient filters
    const patientFilters: any = {
      deleted_at: null,
      visits: {
        some: {
          deleted_at: null,
          status: VisitStatus.SCHEDULED,
          visit_date: { lt: thresholdDate },
        },
      },
    };

    if (query.region) {
      patientFilters.province = query.region;
    }

    if (query.search) {
      patientFilters.OR = [
        { firstname: { contains: query.search, mode: 'insensitive' } },
        { lastname: { contains: query.search, mode: 'insensitive' } },
        { id: { contains: query.search, mode: 'insensitive' } },
        { ubuntuHealthId: { contains: query.search, mode: 'insensitive' } },
        { emrPatientId: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (user?.role !== 'Admin' && user?.facility_id) {
      if (user?.role !== 'Admin') {
        if (!user?.facility_id) {
          throw new BadRequestException('User has no facility context');
        }
        patientFilters.AND = [
          {
            OR: [
              { facilityId: user.facility_id },
              {
                memberships: {
                  some: { facilityId: user.facility_id, isCurrent: true },
                },
              },
              {
                AND: [
                  {
                    PatientTransfer: {
                      some: {
                        toFacilityId: user.facility_id,
                        status: 'ACCEPTED',
                      },
                    },
                  },
                  {
                    visits: {
                      some: {
                        visit_type: 'IPD',
                        discharge_datetime: null,
                        deleted_at: null,
                      },
                    },
                  },
                ],
              },
            ],
          },
        ];
      }
    }

    // Candidate patients, then keep only those whose latest visit is truly overdue.
    const patients = await this.prisma.patient.findMany({
      where: patientFilters,
      include: {
        palliative_care: { select: { id: true } },
        visits: {
          where: {
            deleted_at: null,
            status: VisitStatus.SCHEDULED,
            visit_date: { lt: thresholdDate },
          },
          orderBy: [{ visit_date: 'asc' }],
          take: 1,
          select: {
            visit_date: true,
            created_at: true,
          },
        },
      },
    });

    // Map patients to DTOs from latest visit and threshold rules.
    const result: LostToFollowUpPatientDto[] = [];

    for (const patient of patients) {
      const lateScheduledVisit = patient.visits[0];
      if (!lateScheduledVisit) {
        continue;
      }

      const lastVisitDate =
        lateScheduledVisit.visit_date || lateScheduledVisit.created_at;
      const daysLate = Math.max(
        0,
        Math.floor(
          (now.getTime() - lateScheduledVisit.visit_date.getTime()) /
            DashboardService.DAY_IN_MS,
        ),
      );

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
        program: patient.palliative_care ? 'Palliative Care' : 'Paper-based',
      });
    }

    return result.sort((a, b) => b.daysLate - a.daysLate);
  }

  async getFacilityPatientOverview(user: any, year: number) {
    const facilityId = user.facility_id;

    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);
    const getOverviewDate = (patient: {
      enrollmentDate?: Date | null;
      created_at: Date;
    }) => patient.enrollmentDate ?? patient.created_at;

    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
      name: monthNames[index],
      totalPatients: 0,
      newCases: 0,
      severePain: 0,
      deaths: 0,
    }));

    // NEW PATIENTS
    const newPatients = await this.prisma.patient.findMany({
      where: {
        deleted_at: null,
        facilityId,
        OR: [
          {
            enrollmentDate: {
              gte: startDate,
              lte: endDate,
            },
          },
          {
            enrollmentDate: null,
            created_at: {
              gte: startDate,
              lte: endDate,
            },
          },
        ],
      },
      select: {
        created_at: true,
        enrollmentDate: true,
      },
    });

    newPatients.forEach((patient) => {
      const month = getOverviewDate(patient).getMonth();
      monthlyData[month].newCases += 1;
    });

    // SEVERE PAIN (using PainSeverity relation)
    const severePainPatients = await this.prisma.patient.findMany({
      where: {
        deleted_at: null,
        facilityId,
        painSeverity: {
          name: 'Severe',
        },
        OR: [
          {
            enrollmentDate: {
              gte: startDate,
              lte: endDate,
            },
          },
          {
            enrollmentDate: null,
            created_at: {
              gte: startDate,
              lte: endDate,
            },
          },
        ],
      },
      select: {
        created_at: true,
        enrollmentDate: true,
      },
    });

    severePainPatients.forEach((patient) => {
      const month = getOverviewDate(patient).getMonth();
      monthlyData[month].severePain += 1;
    });

    // DEATHS
    const deaths = await this.prisma.patientDeath.findMany({
      where: {
        patient: {
          facilityId,
          deleted_at: null,
        },
        dateOfDeath: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        dateOfDeath: true,
      },
    });

    deaths.forEach((death) => {
      const month = new Date(death.dateOfDeath).getMonth();
      monthlyData[month].deaths += 1;
    });

    // TOTAL PATIENTS use the patient's own as-of month and do not carry forward.
    const allPatients = await this.prisma.patient.findMany({
      where: {
        deleted_at: null,
        facilityId,
        OR: [
          {
            enrollmentDate: {
              gte: startDate,
              lte: endDate,
            },
          },
          {
            enrollmentDate: null,
            created_at: {
              gte: startDate,
              lte: endDate,
            },
          },
        ],
      },
      select: {
        created_at: true,
        enrollmentDate: true,
      },
    });

    allPatients.forEach((patient) => {
      const month = getOverviewDate(patient).getMonth();
      monthlyData[month].totalPatients += 1;
    });

    return monthlyData;
  }

  // async getDeceasedPatients(user: any) {
  //   const facilityId = user?.facility_id;

  //   const patientScope =
  //     user?.role === 'Admin' ? {} : this.buildFacilityPatientScope(facilityId);

  //   const deaths = await this.prisma.patientDeath.findMany({
  //     where: {
  //       patient: {
  //         deleted_at: null,
  //         ...(patientScope ?? {}),
  //       },
  //     },
  //     include: {
  //       patient: {
  //         select: {
  //           id: true,
  //           ubuntuHealthId: true,
  //           emrPatientId: true,
  //           firstname: true,
  //           lastname: true,
  //           age: true,
  //           gender: true,
  //           province: true,
  //         },
  //       },
  //     },
  //     orderBy: {
  //       dateOfDeath: 'desc',
  //     },
  //   });

  //   return deaths.map((death) => ({
  //     id: death.patient.id,
  //     ubuntuHealthId: death.patient.ubuntuHealthId ?? '',
  //     emrPatientId: death.patient.emrPatientId ?? '',
  //     name: [death.patient.firstname, death.patient.lastname]
  //       .filter(Boolean)
  //       .join(' '),
  //     age: death.patient.age ?? 0,
  //     gender: death.patient.gender ?? '',
  //     region: death.patient.province ?? '',
  //     dateOfDeath: death.dateOfDeath.toISOString().split('T')[0],
  //     placeOfDeath: death.placeOfDeath,
  //     causeOfDeath: death.causeOfDeath ?? '',
  //   }));
  // }

  async getDeceasedPatients(user: any) {
    const facilityId = user?.facility_id;

    const patientScope =
      user?.role === 'Admin' ? {} : this.buildFacilityPatientScope(facilityId);

    const deaths = await this.prisma.patientDeath.findMany({
      where: {
        patient: {
          deleted_at: null,
          ...(patientScope ?? {}),
        },
      },
      include: {
        patient: {
          select: {
            id: true,
            ubuntuHealthId: true,
            emrPatientId: true,
            firstname: true,
            lastname: true,
            age: true,
            gender: true,

            // demographics
            province: true,
            district: true,
            sector: true,
            cell: true,
            village: true,

            occupation: true,
            nationality: true,

            primaryPhoneNumber: true,
            secondaryPhoneNumber: true,

            created_at: true,

            facility: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },

        recordedBy: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
          },
        },
      },

      orderBy: {
        dateOfDeath: 'desc',
      },
    });

    return deaths.map((death) => ({
      id: death.patient.id,

      ubuntuHealthId: death.patient.ubuntuHealthId ?? '',
      emrPatientId: death.patient.emrPatientId ?? '',

      name: [death.patient.firstname, death.patient.lastname]
        .filter(Boolean)
        .join(' '),

      age: death.patient.age ?? null,
      gender: death.patient.gender ?? null,

      occupation: death.patient.occupation ?? null,

      phone: death.patient.primaryPhoneNumber ?? null,

      location: {
        province: death.patient.province ?? null,
        district: death.patient.district ?? null,
        sector: death.patient.sector ?? null,
        cell: death.patient.cell ?? null,
        village: death.patient.village ?? null,
      },

      facility: death.patient.facility ?? null,

      dateOfDeath: death.dateOfDeath
        ? death.dateOfDeath.toISOString().split('T')[0]
        : null,

      placeOfDeath: death.placeOfDeath ?? null,

      causeOfDeath: death.causeOfDeath ?? null,

      recordedAt: death.recordedAt ? death.recordedAt.toISOString() : null,

      recordedBy: death.recordedBy
        ? `${death.recordedBy.first_name} ${death.recordedBy.last_name}`
        : null,
    }));
  }

  // async getAdminOverviewAnalytics() {
  //   const patients = await this.prisma.patient.findMany({
  //     where: { deleted_at: null },
  //     include: {
  //       painSeverity: true,
  //     },
  //   });

  //   const total = patients.length;

  //   const severePainPatients = patients.filter(
  //     (p) => p.painSeverity && p.painSeverity.max_value >= 7,
  //   );

  //   const morphineUsers = severePainPatients.filter(
  //     (p) => p.painMedicine?.toLowerCase() === 'morphine',
  //   );

  //   const active = patients.filter((p) => p.status === 'active').length;

  //   const lostToFollowup = patients.filter(
  //     (p) => p.outcome === 'Lost to Followup',
  //   ).length;

  //   const deaths = patients.filter((p) => p.outcome === 'Died').length;

  //   const transferred = patients.filter(
  //     (p) => p.outcome === 'Transferred',
  //   ).length;

  //   const eolCare = patients.filter(
  //     (p) =>
  //       p.outcome === 'Died' && p.painMedicine?.toLowerCase() === 'morphine',
  //   ).length;

  //   const outcomes: Record<string, number> = {};

  //   patients.forEach((p) => {
  //     const outcome = p.outcome || 'Unknown';
  //     outcomes[outcome] = (outcomes[outcome] || 0) + 1;
  //   });

  //   const outcomeDistribution = Object.entries(outcomes)
  //     .map(([name, value]) => ({ name, value }))
  //     .sort((a, b) => b.value - a.value);

  //   return {
  //     total,

  //     active,

  //     retentionRate:
  //       total > 0 ? Math.round(((total - lostToFollowup) / total) * 100) : 0,

  //     painManagement: {
  //       percentage:
  //         severePainPatients.length > 0
  //           ? Math.round(
  //               (morphineUsers.length / severePainPatients.length) * 100,
  //             )
  //           : 0,
  //       morphineUsers: morphineUsers.length,
  //       severePainPatients: severePainPatients.length,
  //     },

  //     endOfLifeCare: {
  //       percentage: deaths > 0 ? Math.round((eolCare / deaths) * 100) : 0,
  //       morphineDeaths: eolCare,
  //       totalDeaths: deaths,
  //     },

  //     communityIntegration: {
  //       percentage: total > 0 ? Math.round((transferred / total) * 100) : 0,
  //       transferred,
  //     },

  //     outcomes: outcomeDistribution,
  //   };
  // }

  async getAdminOverviewAnalytics() {
    const now = new Date();
    const lostThreshold = new Date(now);
    lostThreshold.setMonth(lostThreshold.getMonth() - 6);

    const patients = await this.prisma.patient.findMany({
      where: { deleted_at: null },
      include: {
        enrollment: {
          select: {
            primaryDiagnosis: true,
          },
        },
        painSeverity: true,
        deathInfo: true,
        PatientTransfer: {
          where: { status: TransferStatus.ACCEPTED },
          select: { id: true },
          take: 1,
        },
        visits: {
          where: { deleted_at: null },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          take: 1,
          select: {
            visit_type: true,
            next_follow_up_date: true,
          },
        },
      },
    });

    const total = patients.length;

    const severePainPatients = patients.filter(
      (p) => p.painSeverity && p.painSeverity.max_value >= 7,
    );

    const morphineUsers = severePainPatients.filter(
      (p) => p.painMedicine?.toLowerCase() === 'morphine',
    );

    const active = patients.filter((p) => p.status === 'active').length;

    const deaths = patients.filter((p) => p.deathInfo !== null).length;

    const eolCare = patients.filter(
      (p) =>
        p.deathInfo !== null && p.painMedicine?.toLowerCase() === 'morphine',
    ).length;

    const classifyOutcome = (p: (typeof patients)[number]) => {
      const latestVisit = p.visits?.[0];
      const explicitOutcome = p.outcome?.trim();

      if (p.deathInfo) return 'Died';

      const isLostByExplicit = explicitOutcome === 'Lost to Followup';
      const isLostByFollowUpDate =
        !!latestVisit?.next_follow_up_date &&
        latestVisit.next_follow_up_date < lostThreshold;
      if (isLostByExplicit || isLostByFollowUpDate) return 'Lost to Followup';

      const hasAcceptedTransfer = (p.PatientTransfer?.length ?? 0) > 0;
      if (explicitOutcome === 'Transferred' || hasAcceptedTransfer) {
        return 'Transferred';
      }

      if (latestVisit?.visit_type === 'OPD') return 'OPD';
      if (latestVisit?.visit_type === 'IPD') return 'Hospitalized';

      return 'Unknown';
    };

    const classifiedOutcomes = patients.map((p) => classifyOutcome(p));
    const lostToFollowup = classifiedOutcomes.filter(
      (o) => o === 'Lost to Followup',
    ).length;
    const transferred = classifiedOutcomes.filter(
      (o) => o === 'Transferred',
    ).length;

    const outcomes: Record<string, number> = {};

    classifiedOutcomes.forEach((outcome) => {
      outcomes[outcome] = (outcomes[outcome] || 0) + 1;
    });

    const outcomeDistribution = Object.entries(outcomes)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      total,

      active,

      retentionRate:
        total > 0 ? Math.round(((total - lostToFollowup) / total) * 100) : 0,

      painManagement: {
        percentage:
          severePainPatients.length > 0
            ? Math.round(
                (morphineUsers.length / severePainPatients.length) * 100,
              )
            : 0,
        morphineUsers: morphineUsers.length,
        severePainPatients: severePainPatients.length,
      },

      endOfLifeCare: {
        percentage: deaths > 0 ? Math.round((eolCare / deaths) * 100) : 0,
        morphineDeaths: eolCare,
        totalDeaths: deaths,
      },

      communityIntegration: {
        percentage: total > 0 ? Math.round((transferred / total) * 100) : 0,
        transferred,
      },

      outcomes: outcomeDistribution,
    };
  }

  async getDetailedAnalytics(
    query: DetailedAnalyticsQueryDto,
    user: any,
  ): Promise<DetailedAnalyticsResponseDto> {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const now = new Date();
    const parseMonthIndex = (value?: string): number => {
      if (!value) return -1;
      const trimmed = value.trim();
      if (!trimmed || trimmed.toLowerCase() === 'all') return -1;

      const byShortName = months.findIndex(
        (m) => m.toLowerCase() === trimmed.toLowerCase(),
      );
      if (byShortName >= 0) return byShortName;

      const byNumber = Number(trimmed);
      if (Number.isFinite(byNumber) && byNumber >= 1 && byNumber <= 12) {
        return byNumber - 1;
      }

      const dateLike = new Date(trimmed);
      if (!Number.isNaN(dateLike.getTime())) return dateLike.getMonth();

      return -1;
    };

    const lostThreshold = new Date(now);
    lostThreshold.setMonth(lostThreshold.getMonth() - 6);

    const patientScope =
      user?.role === 'Admin'
        ? {}
        : this.buildFacilityPatientScope(user?.facility_id);

    const patients: DetailedPatient[] = await this.prisma.patient.findMany({
      where: {
        deleted_at: null,
        ...patientScope,
      },
      include: {
        enrollment: {
          select: {
            primaryDiagnosis: true,
          },
        },
        painSeverity: true,
        deathInfo: true,
        PatientTransfer: {
          where: { status: TransferStatus.ACCEPTED },
          select: { id: true, requestedAt: true },
        },
        visits: {
          where: { deleted_at: null },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          select: {
            visit_type: true,
            next_follow_up_date: true,
            visit_date: true,
            created_at: true,
            status: true,
            notes: true,
            visit_summary: true,
            next_follow_up_notes: true,
          },
        },
        facility: {
          select: {
            name: true,
            latitude: true,
            longitude: true,
            province: true,
          },
        },
        cancerDiagnosis: {
          select: {
            label: true,
            isCancer: true,
            ncdCategory: true,
          },
        },
        memberships: {
          where: { isCurrent: true },
          take: 1,
          select: {
            facility: {
              select: {
                name: true,
                latitude: true,
                longitude: true,
                province: true,
              },
            },
          },
        },
      },
    });

    const availableYears = Array.from(
      new Set(
        patients.map((p) =>
          (p.enrollmentDate ?? p.admissionDate ?? p.created_at).getFullYear(),
        ),
      ),
    ).sort((a, b) => b - a);

    const parseRequestedYear = (raw: unknown): number | null => {
      if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
      if (typeof raw !== 'string') return null;
      const trimmed = raw.trim();
      if (!trimmed) return null;

      const direct = Number(trimmed);
      if (Number.isFinite(direct)) return direct;

      const dateLike = new Date(trimmed);
      if (!Number.isNaN(dateLike.getTime())) return dateLike.getFullYear();

      return null;
    };

    const requestedYear = parseRequestedYear(query.year as unknown);
    const selectedYear =
      requestedYear !== null && availableYears.includes(requestedYear)
        ? requestedYear
        : (availableYears[0] ?? now.getFullYear());
    const monthIndexFilter = parseMonthIndex(query.month);
    const diagnosisIds = Array.from(
      new Set(
        patients
          .map((p) => p.enrollment?.primaryDiagnosis?.trim())
          .filter((value): value is string => !!value),
      ),
    );
    const diagnoses = diagnosisIds.length
      ? await this.prisma.diagnosis.findMany({
          where: {
            id: { in: diagnosisIds },
            deleted_at: null,
          },
          select: {
            id: true,
            label: true,
            isCancer: true,
            ncdCategory: true,
          },
        })
      : [];
    const diagnosisMap = new Map(diagnoses.map((d) => [d.id, d]));

    const parsePainScore = (p: DetailedPatient) => {
      const raw = Number(p.painScore);
      if (Number.isFinite(raw)) return raw;
      if (p.painSeverity?.max_value) return p.painSeverity.max_value;
      return 0;
    };

    const getEventDate = (p: DetailedPatient) =>
      p.enrollmentDate ?? p.admissionDate ?? p.created_at;

    const classifyOutcome = (p: DetailedPatient) => {
      const latestVisit = p.visits[0];
      const explicitOutcome = p.outcome?.trim();

      if (p.deathInfo) return 'Died';

      const isLostByExplicit = explicitOutcome === 'Lost to Followup';
      const isLostByFollowUpDate =
        !!latestVisit?.next_follow_up_date &&
        latestVisit.next_follow_up_date < lostThreshold;
      if (isLostByExplicit || isLostByFollowUpDate) return 'Lost to Followup';

      const hasAcceptedTransfer = (p.PatientTransfer?.length ?? 0) > 0;
      if (explicitOutcome === 'Transferred' || hasAcceptedTransfer) {
        return 'Transferred';
      }

      if (latestVisit?.visit_type === 'OPD') return 'OPD';
      if (latestVisit?.visit_type === 'IPD') return 'Hospitalized';

      return 'Unknown';
    };

    const scopedPatients = patients.filter((p) => {
      const d = getEventDate(p);
      const y = d.getFullYear();
      const m = d.getMonth();
      if (y !== selectedYear) return false;
      if (monthIndexFilter >= 0 && m !== monthIndexFilter) return false;
      return true;
    });

    const outcomesMap: Record<string, number> = {};
    const lostCount = scopedPatients.filter(
      (p) => classifyOutcome(p) === 'Lost to Followup',
    ).length;
    const transferredCount = scopedPatients.filter(
      (p) => classifyOutcome(p) === 'Transferred',
    ).length;

    const severePainPatients = scopedPatients.filter(
      (p) => parsePainScore(p) >= 7,
    );
    const morphineUsers = severePainPatients.filter((p) =>
      (p.painMedicine ?? '').toLowerCase().includes('morphine'),
    );
    const deaths = scopedPatients.filter((p) => p.deathInfo !== null).length;
    const eolCare = scopedPatients.filter(
      (p) =>
        p.deathInfo !== null &&
        (p.painMedicine ?? '').toLowerCase().includes('morphine'),
    ).length;
    const active = scopedPatients.filter((p) => p.status === 'active').length;

    scopedPatients.forEach((p) => {
      const outcome = classifyOutcome(p);
      outcomesMap[outcome] = (outcomesMap[outcome] || 0) + 1;
    });

    const overview = {
      total: scopedPatients.length,
      active,
      retentionRate:
        scopedPatients.length > 0
          ? Math.round(
              ((scopedPatients.length - lostCount) / scopedPatients.length) *
                100,
            )
          : 0,
      painManagement: {
        percentage:
          severePainPatients.length > 0
            ? Math.round(
                (morphineUsers.length / severePainPatients.length) * 100,
              )
            : 0,
        morphineUsers: morphineUsers.length,
        severePainPatients: severePainPatients.length,
      },
      endOfLifeCare: {
        percentage: deaths > 0 ? Math.round((eolCare / deaths) * 100) : 0,
        morphineDeaths: eolCare,
        totalDeaths: deaths,
      },
      communityIntegration: {
        percentage:
          scopedPatients.length > 0
            ? Math.round((transferredCount / scopedPatients.length) * 100)
            : 0,
        transferred: transferredCount,
      },
      outcomes: Object.entries(outcomesMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value),
    };

    const ncdCategories = {
      cardiovascular: {
        name: 'Cardiovascular',
        keywords: [
          'cardiopathie',
          'heart',
          'cardiac',
          'stroke',
          'cerebrovascular',
        ],
      },
      cancer: {
        name: 'Cancer',
        keywords: [
          'cancer',
          'carcinoma',
          'tumor',
          'neoplasm',
          'malignant',
          'oncology',
        ],
      },
      diabetes: {
        name: 'Diabetes',
        keywords: ['diabetes', 'diabete', 'diabetic', 'endocrine'],
      },
      neurological: {
        name: 'Neurological',
        keywords: [
          'demence',
          'dementia',
          'neurological',
          'neuro',
          'paralysis',
          'paraplegia',
          'hydrocephalie',
        ],
      },
      respiratory: {
        name: 'Respiratory',
        keywords: ['lung', 'respiratory', 'pulmonary', 'breathing', 'copd'],
      },
    };

    const mapNcdCategory = (
      value?: NcdCategory | null,
    ): keyof typeof ncdCategories | null => {
      switch (value) {
        case NcdCategory.CARDIOVASCULAR:
          return 'cardiovascular';
        case NcdCategory.CANCER:
          return 'cancer';
        case NcdCategory.DIABETES:
          return 'diabetes';
        case NcdCategory.NEUROLOGICAL:
          return 'neurological';
        case NcdCategory.RESPIRATORY:
          return 'respiratory';
        default:
          return null;
      }
    };

    const classifyNcd = (p: DetailedPatient) => {
      const selectedDiagnosis = p.enrollment?.primaryDiagnosis
        ? diagnosisMap.get(p.enrollment.primaryDiagnosis)
        : null;
      const structuredCategory =
        mapNcdCategory(selectedDiagnosis?.ncdCategory) ??
        mapNcdCategory(p.cancerDiagnosis?.ncdCategory ?? null);
      if (structuredCategory) return structuredCategory;
      if (p.cancerDiagnosis?.isCancer) return 'cancer';

      const diagnosis =
        p.freeTextDiagnosis ??
        selectedDiagnosis?.label ??
        p.cancerDiagnosis?.label ??
        null;
      if (!diagnosis) return null;
      const lower = diagnosis.toLowerCase();
      for (const [key, cat] of Object.entries(ncdCategories)) {
        if (cat.keywords.some((k) => lower.includes(k))) return key;
      }
      return null;
    };

    const getCancerType = (p: DetailedPatient) => {
      const selectedDiagnosis = p.enrollment?.primaryDiagnosis
        ? diagnosisMap.get(p.enrollment.primaryDiagnosis)
        : null;
      const lower = (
        p.freeTextDiagnosis ??
        selectedDiagnosis?.label ??
        p.cancerDiagnosis?.label ??
        ''
      ).toLowerCase();
      if (lower.includes('breast')) return 'Breast';
      if (lower.includes('gastric')) return 'Gastric';
      if (lower.includes('bladder')) return 'Bladder';
      if (lower.includes('prostate') || lower.includes('penis'))
        return 'Prostate';
      if (lower.includes('throat')) return 'Throat';
      if (lower.includes('tubal')) return 'Tubal';
      return 'Other';
    };

    const ncdStats = {
      total: 0,
      byCategory: Object.fromEntries(
        Object.keys(ncdCategories).map((k) => [
          k,
          { count: 0, deaths: 0, severePain: 0, morphine: 0 },
        ]),
      ) as Record<
        string,
        { count: number; deaths: number; severePain: number; morphine: number }
      >,
      cancerTypes: {} as Record<string, number>,
      ageGroups: { under20: 0, twentyTo60: 0, over60: 0 },
      outcomes: { died: 0, active: 0, other: 0 },
      painStats: { total: 0, severe: 0, morphine: 0 },
    };

    scopedPatients.forEach((p) => {
      const ncdType = classifyNcd(p);
      if (!ncdType) return;

      ncdStats.total += 1;
      ncdStats.byCategory[ncdType].count += 1;

      const outcome = classifyOutcome(p);
      if (outcome === 'Died') {
        ncdStats.byCategory[ncdType].deaths += 1;
        ncdStats.outcomes.died += 1;
      } else if (p.status === 'active') {
        ncdStats.outcomes.active += 1;
      } else {
        ncdStats.outcomes.other += 1;
      }

      const painScore = parsePainScore(p);
      if (painScore >= 7) {
        ncdStats.byCategory[ncdType].severePain += 1;
        ncdStats.painStats.severe += 1;
        if ((p.painMedicine ?? '').toLowerCase().includes('morphine')) {
          ncdStats.byCategory[ncdType].morphine += 1;
          ncdStats.painStats.morphine += 1;
        }
      }
      if (painScore > 0) ncdStats.painStats.total += 1;

      if (ncdType === 'cancer') {
        const ct = getCancerType(p);
        ncdStats.cancerTypes[ct] = (ncdStats.cancerTypes[ct] || 0) + 1;
      }

      const age = p.age ?? 0;
      if (age < 20) ncdStats.ageGroups.under20 += 1;
      else if (age <= 60) ncdStats.ageGroups.twentyTo60 += 1;
      else ncdStats.ageGroups.over60 += 1;
    });

    const ncd = {
      total: ncdStats.total,
      categories: Object.entries(ncdCategories)
        .map(([key, meta]) => ({
          key,
          name: meta.name,
          ...ncdStats.byCategory[key],
        }))
        .sort((a, b) => b.count - a.count),
      cancerTypes: Object.entries(ncdStats.cancerTypes)
        .sort(([, a], [, b]) => b - a)
        .map(([name, value]) => ({ name, value })),
      ageGroups: ncdStats.ageGroups,
      outcomes: ncdStats.outcomes,
      painStats: ncdStats.painStats,
    };

    const monthlyProgramData = months.map((month, idx) => ({
      month,
      year: selectedYear,
      totalPatientsBeginning: {
        under20F: 0,
        under20M: 0,
        over20F: 0,
        over20M: 0,
      },
      newCasesFromCatchmentArea: 0,
      newCasesOutsideCatchmentArea: 0,
      patientsSeenFourTimes: 0,
      lostToFollowUp: 0,
      severePainPatients: 0,
      severePainWithMorphine: 0,
      totalDeaths: 0,
      diedWithEndOfLifeCare: 0,
      referredToOtherLevels: 0,
      referredToCommunity: 0,
      counterReferralsReceived: 0,
      _index: idx,
    }));

    const yearPatients = patients.filter(
      (p) => getEventDate(p).getFullYear() === selectedYear,
    );

    for (const p of yearPatients) {
      const idx = getEventDate(p).getMonth();
      const row = monthlyProgramData[idx];
      if (!row) continue;

      const outcome = classifyOutcome(p);
      const painScore = parsePainScore(p);
      const morphine = (p.painMedicine ?? '')
        .toLowerCase()
        .includes('morphine');
      const outside = !!p.referredFromFacilityId || outcome === 'Transferred';

      if (outside) row.newCasesOutsideCatchmentArea += 1;
      else row.newCasesFromCatchmentArea += 1;

      if ((p.visits?.length ?? 0) >= 4) row.patientsSeenFourTimes += 1;
      if (outcome === 'Lost to Followup') row.lostToFollowUp += 1;
      if (painScore >= 7) {
        row.severePainPatients += 1;
        if (morphine) row.severePainWithMorphine += 1;
      }
      if (outcome === 'Died') {
        row.totalDeaths += 1;
        if (morphine) row.diedWithEndOfLifeCare += 1;
      }
      if (outcome === 'Transferred') row.referredToOtherLevels += 1;
      if (p.visits[0]?.visit_type === 'OPD') row.referredToCommunity += 1;
      if (p.referredFromFacilityId) row.counterReferralsReceived += 1;

      const age = p.age ?? 0;
      const sex = p.gender?.toString().toLowerCase().startsWith('f')
        ? 'F'
        : p.gender?.toString().toLowerCase().startsWith('m')
          ? 'M'
          : 'U';
      for (let i = idx; i < 12; i++) {
        if (age < 20) {
          if (sex === 'F')
            monthlyProgramData[i].totalPatientsBeginning.under20F += 1;
          if (sex === 'M')
            monthlyProgramData[i].totalPatientsBeginning.under20M += 1;
        } else {
          if (sex === 'F')
            monthlyProgramData[i].totalPatientsBeginning.over20F += 1;
          if (sex === 'M')
            monthlyProgramData[i].totalPatientsBeginning.over20M += 1;
        }
      }
    }

    const monthlyFiltered =
      monthIndexFilter >= 0
        ? monthlyProgramData.filter((d) => d._index === monthIndexFilter)
        : monthlyProgramData;

    const programSummary = monthlyFiltered.reduce(
      (acc, d) => {
        acc.severePain += d.severePainPatients;
        acc.morphineUsers += d.severePainWithMorphine;
        acc.deaths += d.totalDeaths;
        acc.endOfLifeCare += d.diedWithEndOfLifeCare;
        acc.lostToFollowUp += d.lostToFollowUp;
        acc.patientsSeenFourTimes += d.patientsSeenFourTimes;
        acc.referredToOtherLevels += d.referredToOtherLevels;
        acc.referredToCommunity += d.referredToCommunity;
        acc.counterReferralsReceived += d.counterReferralsReceived;
        return acc;
      },
      {
        severePain: 0,
        morphineUsers: 0,
        deaths: 0,
        endOfLifeCare: 0,
        lostToFollowUp: 0,
        patientsSeenFourTimes: 0,
        referredToOtherLevels: 0,
        referredToCommunity: 0,
        counterReferralsReceived: 0,
      },
    );

    const getCoords = (value: any): number | null => {
      if (value === null || value === undefined) return null;
      const n = Number(value);
      return Number.isFinite(n) ? n : null;
    };

    const haversineKm = (
      lat1: number,
      lon1: number,
      lat2: number,
      lon2: number,
    ) => {
      const toRad = (x: number) => (x * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
          Math.cos(toRad(lat2)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return 6371 * c;
    };

    const geospatialPatients = scopedPatients.map((p) => {
      const patientLat = getCoords(p.latitude);
      const patientLng = getCoords(p.longitude);
      const membershipFacility = p.memberships[0]?.facility;
      const facility = p.facility ?? membershipFacility;
      const facilityLat = getCoords(facility?.latitude);
      const facilityLng = getCoords(facility?.longitude);

      const speed = this.getSpeedForTransportMode(p.modeOfTransport);
      const distanceKm =
        patientLat !== null &&
        patientLng !== null &&
        facilityLat !== null &&
        facilityLng !== null
          ? haversineKm(patientLat, patientLng, facilityLat, facilityLng)
          : null;

      const travelTimeMinutes =
        distanceKm !== null
          ? Math.max(8, Math.round((distanceKm / speed) * 60 + 8))
          : null;

      return {
        id: p.id,
        name: p.ubuntuHealthId || p.emrPatientId || p.id,
        latitude: patientLat,
        longitude: patientLng,
        province: p.province ?? 'Unknown',
        district: p.district ?? 'Unknown',
        facility: facility?.name ?? 'Unknown Facility',
        facilityLatitude: facilityLat,
        facilityLongitude: facilityLng,
        distanceKm,
        travelTimeMinutes,
        modeOfTransport: p.modeOfTransport ?? 'Unknown',
        outcome: classifyOutcome(p),
        diagnosis: p.freeTextDiagnosis ?? null,
        age: p.age ?? null,
        hasExactCoordinates: patientLat !== null && patientLng !== null,
      };
    });

    const facilityMap = new Map<
      string,
      {
        patientCount: number;
        latitude: number | null;
        longitude: number | null;
        province: string;
      }
    >();
    geospatialPatients.forEach((p) => {
      const current = facilityMap.get(p.facility) ?? {
        patientCount: 0,
        latitude: p.facilityLatitude,
        longitude: p.facilityLongitude,
        province: p.province,
      };
      current.patientCount += 1;
      if (current.latitude === null) current.latitude = p.facilityLatitude;
      if (current.longitude === null) current.longitude = p.facilityLongitude;
      if (current.province === 'Unknown' && p.province !== 'Unknown') {
        current.province = p.province;
      }
      facilityMap.set(p.facility, current);
    });

    const travelWithTime = geospatialPatients.filter(
      (p) => p.travelTimeMinutes !== null,
    ) as Array<{ travelTimeMinutes: number }>;
    const withTravelTime = travelWithTime.length;
    const travelBins = [
      {
        name: '0-30 min',
        value: travelWithTime.filter((p) => p.travelTimeMinutes <= 30).length,
      },
      {
        name: '31-60 min',
        value: travelWithTime.filter(
          (p) => p.travelTimeMinutes > 30 && p.travelTimeMinutes <= 60,
        ).length,
      },
      {
        name: '61-120 min',
        value: travelWithTime.filter(
          (p) => p.travelTimeMinutes > 60 && p.travelTimeMinutes <= 120,
        ).length,
      },
      {
        name: '120+ min',
        value: travelWithTime.filter((p) => p.travelTimeMinutes > 120).length,
      },
    ];

    const geospatial = {
      patients: geospatialPatients,
      facilities: Array.from(facilityMap.entries()).map(([name, v]) => ({
        name,
        ...v,
      })),
      travelTimeDistribution: travelBins,
      summary: {
        totalPatients: geospatialPatients.length,
        withCoordinates: geospatialPatients.filter((p) => p.hasExactCoordinates)
          .length,
        withTravelTime,
        averageTravelTimeMinutes:
          withTravelTime > 0
            ? Math.round(
                travelWithTime.reduce((s, p) => s + p.travelTimeMinutes, 0) /
                  withTravelTime,
              )
            : 0,
        goodAccessPercentage:
          withTravelTime > 0
            ? Math.round(
                (travelWithTime.filter((p) => p.travelTimeMinutes <= 60)
                  .length /
                  withTravelTime) *
                  100,
              )
            : 0,
      },
    };

    const currentYear = new Date().getFullYear();
    const historicalYears = [currentYear - 2, currentYear - 1, currentYear];

    const getSeason = (date: Date) => {
      const month = date.getMonth();
      if (month >= 2 && month <= 4) return 'spring'; // Mar-May
      if (month >= 5 && month <= 7) return 'summer'; // Jun-Aug
      if (month >= 8 && month <= 10) return 'autumn'; // Sep-Nov
      return 'winter'; // Dec-Feb
    };

    const currentYearVal = now.getFullYear();
    const currentMonthVal = now.getMonth();
    const currentSeason = getSeason(now);

    const getPrevSeason = (s: string) => {
      if (s === 'spring') return 'winter';
      if (s === 'summer') return 'spring';
      if (s === 'autumn') return 'summer';
      return 'autumn';
    };
    const prevSeason = getPrevSeason(currentSeason);
    const prevSeasonYear =
      currentSeason === 'winter' && currentMonthVal <= 1
        ? currentYearVal - 1
        : currentYearVal;

    const getTransitionTrend = (type: 'IPD_OPD' | 'TRANSFER') => {
      const counts = { current: 0, previous: 0 };

      patients.forEach((p) => {
        const v = [...p.visits]
          .filter((visit) => visit.status === VisitStatus.COMPLETED)
          .sort(
            (a, b) =>
              (a.visit_date || a.created_at).getTime() -
              (b.visit_date || b.created_at).getTime(),
          );

        v.forEach((visit, idx) => {
          const d = visit.visit_date || visit.created_at;
          const s = getSeason(d);
          const y = d.getFullYear();

          let isMatch = false;
          if (type === 'IPD_OPD') {
            if (
              visit.visit_type === VisitType.IPD &&
              v[idx + 1]?.visit_type === VisitType.OPD
            ) {
              isMatch = true;
            }
          } else {
            if (
              p.PatientTransfer?.some((t) => {
                const td = new Date(t.requestedAt);
                return (
                  td.getTime() >= d.getTime() &&
                  td.getTime() <=
                    (
                      v[idx + 1]?.visit_date ||
                      v[idx + 1]?.created_at ||
                      now
                    ).getTime()
                );
              })
            ) {
              isMatch = true;
            }
          }

          if (isMatch) {
            if (y === currentYearVal && s === currentSeason) counts.current++;
            if (y === prevSeasonYear && s === prevSeason) counts.previous++;
          }
        });
      });

      if (counts.previous === 0) return counts.current > 0 ? '+100%' : '0%';
      const diff = ((counts.current - counts.previous) / counts.previous) * 100;
      return `${diff >= 0 ? '+' : ''}${Math.round(diff)}%`;
    };

    const movement = {
      monthlyOPDVisits: months.map((month, idx) => ({
        name: month,
        value: patients.reduce((sum, p) => {
          const count = p.visits.filter(
            (v) =>
              v.visit_type === VisitType.OPD &&
              v.status === VisitStatus.COMPLETED &&
              (v.visit_date || v.created_at).getMonth() === idx &&
              (v.visit_date || v.created_at).getFullYear() === selectedYear,
          ).length;
          return sum + count;
        }, 0),
      })),
      transitions: [
        {
          name: 'Hospital to Community (IPD → OPD)',
          value: patients.filter((p) => {
            const v = [...p.visits]
              .filter((visit) => visit.status === VisitStatus.COMPLETED)
              .sort(
                (a, b) =>
                  (a.visit_date || a.created_at).getTime() -
                  (b.visit_date || b.created_at).getTime(),
              );

            return v.some((visit, idx) => {
              if (visit.visit_type !== VisitType.OPD || idx === 0) return false;

              // Check if previous visit was IPD
              const prev = v[idx - 1];
              if (prev.visit_type !== VisitType.IPD) return false;

              // Check if this transition (the OPD visit) happened in the filtered period
              const d = visit.visit_date || visit.created_at;
              if (d.getFullYear() !== selectedYear) return false;
              if (monthIndexFilter >= 0 && d.getMonth() !== monthIndexFilter)
                return false;

              return true;
            });
          }).length,
          trend: getTransitionTrend('IPD_OPD'),
        },
        {
          name: 'Inter-facility Transfers',
          value: patients.filter((p) => {
            return (p.PatientTransfer || []).some((t) => {
              const d = new Date(t.requestedAt);
              if (d.getFullYear() !== selectedYear) return false;
              if (monthIndexFilter >= 0 && d.getMonth() !== monthIndexFilter)
                return false;
              return true;
            });
          }).length,
          trend: getTransitionTrend('TRANSFER'),
        },
      ],
      historicalTrends: historicalYears.map((year) => {
        const springSet = new Set();
        const summerSet = new Set();
        const autumnSet = new Set();
        const winterSet = new Set();

        patients.forEach((p) => {
          p.visits.forEach((v) => {
            if (v.status !== VisitStatus.COMPLETED) return; // Only count attended visits

            const d = v.visit_date || v.created_at;
            if (d.getFullYear() === year) {
              const s = getSeason(d);
              if (s === 'spring') springSet.add(p.id);
              else if (s === 'summer') summerSet.add(p.id);
              else if (s === 'autumn') autumnSet.add(p.id);
              else winterSet.add(p.id);
            }
          });
        });
        return {
          year,
          spring: springSet.size,
          summer: summerSet.size,
          autumn: autumnSet.size,
          winter: winterSet.size,
        };
      }),
      transportDistances: Array.from(
        new Set(patients.map((p) => p.modeOfTransport).filter(Boolean)),
      ).map((mode) => {
        const patientsInMode = geospatialPatients.filter((p) => {
          const originalPatient = patients.find((orig) => orig.id === p.id);
          return (
            originalPatient?.modeOfTransport === mode &&
            (p as any).distanceKm !== undefined
          );
        });

        const totalKm = patientsInMode.reduce(
          (sum, p) => sum + ((p as any).distanceKm || 0),
          0,
        );

        return {
          mode: mode!,
          totalKm: Math.round(totalKm),
          avgKm:
            patientsInMode.length > 0
              ? Number((totalKm / patientsInMode.length).toFixed(1))
              : 0,
          patientCount: patientsInMode.length,
        };
      }),
    };

    return {
      overview,
      ncd,
      monthlyProgramData: monthlyFiltered.map(({ _index, ...rest }) => rest),
      programSummary,
      geospatial,
      movement,
    };
  }

  async getHmisReport(
    query: HmisReportQueryDto,
    user: any,
  ): Promise<HmisReportResponseDto> {
    const facilityId = user?.facility_id;
    if (!facilityId) {
      throw new BadRequestException(
        'Facility context is required for HMIS report generation',
      );
    }

    const monthNamesShort = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const monthNamesLong = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const now = new Date();

    const parseYear = (raw?: string): number => {
      if (!raw?.trim()) return now.getFullYear();
      const direct = Number(raw.trim());
      if (Number.isFinite(direct)) return direct;
      const dateLike = new Date(raw);
      return Number.isNaN(dateLike.getTime())
        ? now.getFullYear()
        : dateLike.getFullYear();
    };

    const parseMonthIndex = (raw?: string): number => {
      if (!raw?.trim()) return now.getMonth();
      const trimmed = raw.trim();
      const shortIdx = monthNamesShort.findIndex(
        (month) => month.toLowerCase() === trimmed.toLowerCase(),
      );
      if (shortIdx >= 0) return shortIdx;
      const longIdx = monthNamesLong.findIndex(
        (month) => month.toLowerCase() === trimmed.toLowerCase(),
      );
      if (longIdx >= 0) return longIdx;
      const byNumber = Number(trimmed);
      if (Number.isFinite(byNumber) && byNumber >= 1 && byNumber <= 12) {
        return byNumber - 1;
      }
      const dateLike = new Date(trimmed);
      return Number.isNaN(dateLike.getTime())
        ? now.getMonth()
        : dateLike.getMonth();
    };

    const selectedYear = parseYear(query.year);
    const selectedMonthIndex = parseMonthIndex(query.month);
    const startOfMonth = new Date(selectedYear, selectedMonthIndex, 1);
    const endOfMonth = new Date(
      selectedYear,
      selectedMonthIndex + 1,
      0,
      23,
      59,
      59,
      999,
    );
    const lostThreshold = new Date(endOfMonth);
    lostThreshold.setMonth(lostThreshold.getMonth() - 6);

    const facility = await this.prisma.facility.findUnique({
      where: { id: facilityId },
      select: {
        id: true,
        name: true,
        type: true,
        province: true,
        district: true,
      },
    });
    if (!facility) {
      throw new BadRequestException('Facility not found for current user');
    }

    const patients = await this.prisma.patient.findMany({
      where: {
        deleted_at: null,
        ...this.buildFacilityPatientScope(facilityId),
      },
      include: {
        enrollment: {
          select: {
            transferIn: true,
          },
        },
        deathInfo: {
          select: {
            dateOfDeath: true,
          },
        },
        PatientTransfer: {
          where: { status: TransferStatus.ACCEPTED },
          select: {
            requestedAt: true,
            acceptedAt: true,
          },
        },
        visits: {
          where: { deleted_at: null },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          select: {
            visit_type: true,
            visit_date: true,
            created_at: true,
            next_follow_up_date: true,
          },
        },
      },
    });

    const rows = [
      {
        indicator:
          'Total Patients in palliative care at the beginning of the month (old cases)',
        key: 'totalPatientsBeginning',
      },
      {
        indicator:
          'Patients in palliative care new cases this month from the catchment area (zone)',
        key: 'newCasesCatchment',
      },
      {
        indicator:
          'Patients in palliative care new cases this month (hors zone)',
        key: 'newCasesOutside',
      },
      {
        indicator:
          'Patients seen by the palliative care team at least four time this month',
        key: 'seenFourTimes',
      },
      {
        indicator: 'Severe pain (7-10) patients this month',
        key: 'severePain',
      },
      {
        indicator: 'Severe pain patients that receive morphine',
        key: 'severePainMorphine',
      },
      {
        indicator:
          'Total Patients in palliative care Lost to follow up ( missed RDV at least 6 months)',
        key: 'lostToFollowUp',
      },
      {
        indicator: 'Patients in palliative care Referred to other levels',
        key: 'referredOtherLevels',
      },
      {
        indicator:
          'Patients in palliative care Referred to the community levels',
        key: 'referredCommunity',
      },
      {
        indicator: 'Patients in palliative care Counter referrals received',
        key: 'counterReferrals',
      },
      {
        indicator: 'Died received end of life care and bereavement support',
        key: 'diedWithCare',
      },
      {
        indicator: 'Total death in palliative care',
        key: 'totalDeath',
      },
    ].map((row) => ({
      ...row,
      under20: { female: 0, male: 0 },
      over20: { female: 0, male: 0 },
    }));

    const rowMap = new Map(rows.map((row) => [row.key, row]));

    const getEventDate = (patient: (typeof patients)[number]) =>
      patient.enrollmentDate ?? patient.admissionDate ?? patient.created_at;

    const getAge = (patient: (typeof patients)[number]) => {
      if (typeof patient.age === 'number' && Number.isFinite(patient.age)) {
        return patient.age;
      }
      if (patient.dateOfBirth) {
        const birth = new Date(patient.dateOfBirth);
        let age = endOfMonth.getFullYear() - birth.getFullYear();
        const monthDiff = endOfMonth.getMonth() - birth.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && endOfMonth.getDate() < birth.getDate())
        ) {
          age -= 1;
        }
        return Math.max(age, 0);
      }
      return null;
    };

    const incrementRow = (
      rowKey: string,
      patient: (typeof patients)[number],
    ) => {
      const row = rowMap.get(rowKey);
      if (!row) return;
      const age = getAge(patient);
      const isUnder20 = age !== null && age < 20;
      const gender = (patient.gender ?? '').toString().toLowerCase();
      const sexKey = gender.startsWith('f')
        ? 'female'
        : gender.startsWith('m')
          ? 'male'
          : null;
      if (!sexKey) return;
      if (isUnder20) {
        row.under20[sexKey] += 1;
      } else {
        row.over20[sexKey] += 1;
      }
    };

    patients.forEach((patient) => {
      const eventDate = getEventDate(patient);
      const inReportingMonth =
        eventDate >= startOfMonth && eventDate <= endOfMonth;
      const beforeReportingMonth = eventDate < startOfMonth;
      const monthlyVisits = patient.visits.filter((visit) => {
        const visitDate = visit.visit_date ?? visit.created_at;
        return visitDate >= startOfMonth && visitDate <= endOfMonth;
      });
      const latestVisit = patient.visits[0];
      const hasSeverePain = Number(patient.painScore) >= 7;
      const usesMorphine = (patient.painMedicine ?? '')
        .toLowerCase()
        .includes('morphine');
      const isOutsideCatchment =
        !!patient.referredFromFacilityId || !!patient.enrollment?.transferIn;
      const acceptedTransferInMonth = patient.PatientTransfer.some(
        (transfer) => {
          const transferDate = transfer.acceptedAt ?? transfer.requestedAt;
          return (
            !!transferDate &&
            transferDate >= startOfMonth &&
            transferDate <= endOfMonth
          );
        },
      );
      const deathDate = patient.deathInfo?.dateOfDeath ?? null;

      if (beforeReportingMonth) {
        incrementRow('totalPatientsBeginning', patient);
      }

      if (inReportingMonth) {
        incrementRow(
          isOutsideCatchment ? 'newCasesOutside' : 'newCasesCatchment',
          patient,
        );
      }

      if (monthlyVisits.length >= 4) {
        incrementRow('seenFourTimes', patient);
      }

      if (monthlyVisits.length > 0 && hasSeverePain) {
        incrementRow('severePain', patient);
        if (usesMorphine) {
          incrementRow('severePainMorphine', patient);
        }
      }

      if (
        latestVisit?.next_follow_up_date &&
        latestVisit.next_follow_up_date < lostThreshold
      ) {
        incrementRow('lostToFollowUp', patient);
      }

      if (acceptedTransferInMonth || patient.outcome === 'Transferred') {
        incrementRow('referredOtherLevels', patient);
      }

      if (monthlyVisits.some((visit) => visit.visit_type === VisitType.OPD)) {
        incrementRow('referredCommunity', patient);
      }

      if (inReportingMonth && !!patient.referredFromFacilityId) {
        incrementRow('counterReferrals', patient);
      }

      if (deathDate && deathDate >= startOfMonth && deathDate <= endOfMonth) {
        incrementRow('totalDeath', patient);
        if (usesMorphine) {
          incrementRow('diedWithCare', patient);
        }
      }
    });

    const totals = rows.reduce(
      (acc, row) => {
        acc.under20Female += row.under20.female;
        acc.under20Male += row.under20.male;
        acc.over20Female += row.over20.female;
        acc.over20Male += row.over20.male;
        return acc;
      },
      {
        under20Female: 0,
        under20Male: 0,
        over20Female: 0,
        over20Male: 0,
      },
    );

    return {
      facility,
      reportingPeriod: {
        year: selectedYear,
        month: monthNamesLong[selectedMonthIndex],
        monthIndex: selectedMonthIndex,
        startDate: startOfMonth.toISOString(),
        endDate: endOfMonth.toISOString(),
      },
      generatedAt: new Date().toISOString(),
      rows,
      totals: {
        ...totals,
        grandTotal:
          totals.under20Female +
          totals.under20Male +
          totals.over20Female +
          totals.over20Male,
      },
    };
  }

  async getFollowUpStatusPatients(query: LostToFollowUpQueryDto, user: any) {
    const now = new Date();

    const lateThreshold = new Date(now.getTime() - DashboardService.DAY_IN_MS);

    const lostThreshold = new Date(now);
    lostThreshold.setMonth(lostThreshold.getMonth() - 6);

    const patientFilters: any = {
      deleted_at: null,
    };

    if (query.region) {
      patientFilters.province = query.region;
    }

    if (query.search) {
      patientFilters.OR = [
        { firstname: { contains: query.search, mode: 'insensitive' } },
        { lastname: { contains: query.search, mode: 'insensitive' } },
        { id: { contains: query.search, mode: 'insensitive' } },
        { ubuntuHealthId: { contains: query.search, mode: 'insensitive' } },
        { emrPatientId: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (user?.role !== 'Admin') {
      if (!user?.facility_id) {
        throw new BadRequestException('User has no facility context');
      }

      patientFilters.AND = [
        {
          OR: [
            { facilityId: user.facility_id },
            {
              memberships: {
                some: { facilityId: user.facility_id, isCurrent: true },
              },
            },
          ],
        },
      ];
    }

    const patients = await this.prisma.patient.findMany({
      where: patientFilters,
      include: {
        palliative_care: { select: { id: true } },
        visits: {
          where: { deleted_at: null, status: { not: VisitStatus.CANCELLED } },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          take: 1,
          select: {
            visit_date: true,
            created_at: true,
            next_follow_up_date: true,
            status: true,
          },
        },
      },
    });

    const latePatients: LostToFollowUpPatientDto[] = [];
    const lostPatients: LostToFollowUpPatientDto[] = [];

    for (const patient of patients) {
      const visit = patient.visits[0];
      if (!visit) continue;

      let followUpDate: Date | null = null;

      if (visit.status === VisitStatus.SCHEDULED) {
        // If the latest record is a scheduled visit in the past, it's late.
        followUpDate = visit.visit_date;
      } else if (visit.status === VisitStatus.COMPLETED) {
        // If the latest record is a completed visit, check its next_follow_up_date.
        followUpDate = visit.next_follow_up_date;
      }

      if (!followUpDate || followUpDate >= lateThreshold) continue;

      const lastVisitDate = visit.visit_date || visit.created_at;

      const daysLate = Math.floor(
        (now.getTime() - followUpDate.getTime()) / DashboardService.DAY_IN_MS,
      );

      const dto: LostToFollowUpPatientDto = {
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
        program: patient.palliative_care ? 'Palliative Care' : 'Paper-based',
      };

      if (followUpDate < lostThreshold) {
        lostPatients.push(dto);
      } else {
        latePatients.push(dto);
      }
    }

    return {
      lateToFollowUp: latePatients.sort((a, b) => b.daysLate - a.daysLate),
      lostToFollowUp: lostPatients.sort((a, b) => b.daysLate - a.daysLate),
    };
  }
}
