import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TransferStatus, UserRole, VisitType } from '@prisma/client';

import { LostToFollowUpQueryDto } from './dto/lost-to-follow-up-query.dto';
import { LostToFollowUpPatientDto } from './dto/lost-to-follow-up.dto';

@Injectable()
export class DashboardService {
  private static readonly DAY_IN_MS = 1000 * 60 * 60 * 24;

  constructor(private prisma: PrismaService) {}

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
    const latestVisitsPerPatient = await this.prisma.patientVisit.findMany({
      where: {
        deleted_at: null,
        visit_date: { lte: asOf },
        patient: {
          deleted_at: null,
          ...(patientScope ?? {}),
        },
      },
      distinct: ['patient_id'],
      orderBy: [
        { patient_id: 'asc' },
        { visit_date: 'desc' },
        { created_at: 'desc' },
      ],
      select: {
        patient_id: true,
        next_follow_up_date: true,
      },
    });

    return latestVisitsPerPatient.filter(
      (visit) =>
        !!visit.next_follow_up_date && visit.next_follow_up_date < asOf,
    ).length;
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
          next_follow_up_date: { lt: thresholdDate },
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
          where: { deleted_at: null },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          take: 1,
          select: {
            visit_date: true,
            created_at: true,
            next_follow_up_date: true,
          },
        },
      },
    });

    // Map patients to DTOs from latest visit and threshold rules.
    const result: LostToFollowUpPatientDto[] = [];

    for (const patient of patients) {
      const latestVisit = patient.visits[0];
      if (!latestVisit?.next_follow_up_date) {
        continue;
      }

      if (latestVisit.next_follow_up_date >= thresholdDate) {
        continue;
      }

      const lastVisitDate = latestVisit.visit_date || latestVisit.created_at;
      const daysLate = Math.max(
        0,
        Math.floor(
          (now.getTime() - latestVisit.next_follow_up_date.getTime()) /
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
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        created_at: true,
      },
    });

    newPatients.forEach((patient) => {
      const month = new Date(patient.created_at).getMonth();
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
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        created_at: true,
      },
    });

    severePainPatients.forEach((patient) => {
      const month = new Date(patient.created_at).getMonth();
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

    // TOTAL PATIENTS (cumulative)
    const allPatients = await this.prisma.patient.findMany({
      where: {
        deleted_at: null,
        facilityId,
        created_at: {
          lte: endDate,
        },
      },
      select: {
        created_at: true,
      },
    });

    allPatients.forEach((patient) => {
      const month = new Date(patient.created_at).getMonth();

      for (let i = month; i < 12; i++) {
        monthlyData[i].totalPatients += 1;
      }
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
          where: { deleted_at: null },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          take: 1,
          select: {
            visit_date: true,
            created_at: true,
            next_follow_up_date: true,
          },
        },
      },
    });

    const latePatients: LostToFollowUpPatientDto[] = [];
    const lostPatients: LostToFollowUpPatientDto[] = [];

    for (const patient of patients) {
      const visit = patient.visits[0];
      if (!visit?.next_follow_up_date) continue;

      const followUpDate = visit.next_follow_up_date;

      if (followUpDate >= lateThreshold) continue;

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
